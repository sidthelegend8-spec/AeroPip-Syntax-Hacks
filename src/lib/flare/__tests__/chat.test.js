import { beforeEach, describe, expect, it, vi } from "vitest";
import { SUBJECTS, getCatalog } from "@/content";
import { UPDATED } from "@/content/updated";
import { deriveProgress } from "@/lib/progress/derive";
import { createFlare } from "../chat";
import { buildLibrary } from "../passages";
import { createChats } from "../store";

const catalog = getCatalog();
const TODAY = "2026-12-26";
const data = { events: [], today: TODAY, catalog, progress: deriveProgress({ events: [], profile: { dailyGoal: 20, timeZone: "UTC" }, today: TODAY, catalog }) };
const library = buildLibrary(SUBJECTS, UPDATED);
const STUDY = "How can I stay focused when I study?";

let saved;
let writer;
let getLibrary;
const box = { get: async () => saved, put: async (record) => (saved = structuredClone(record)), delete: async () => (saved = undefined) };
const open = async (learner = "guest") => {
  const flare = createFlare({ writer, chats: createChats(box), getLibrary });
  await flare.setLearner(learner);
  return flare;
};
const texts = (flare) => flare.getState().messages.map((m) => m.text);
const last = (flare) => flare.getState().messages.at(-1);

/** A model that says each of `says` in turn. */
function fakeWriter(status, says = []) {
  let state = { status };
  return {
    getState: () => state,
    check: vi.fn(async () => {}),
    start: vi.fn(async () => ((state = { status: "ready" }), true)),
    stop: vi.fn(),
    remove: vi.fn(async () => (state = { status: "offered" })),
    write: vi.fn(async (job, onText) => {
      for (const text of says) onText(text);
      return {};
    }),
  };
}

beforeEach(() => {
  saved = undefined;
  writer = fakeWriter("offered");
  getLibrary = vi.fn(async () => library);
});

describe("a chat", () => {
  it("answers from the lessons, which are loaded once and only when needed", async () => {
    const flare = await open();
    expect(getLibrary).not.toHaveBeenCalled();
    await flare.send(" What is drag? ", data);
    await flare.send("What is density altitude?", data);
    expect(flare.getState().messages.map((m) => m.from)).toEqual(["you", "flare", "you", "flare"]);
    expect(texts(flare)[0]).toBe("What is drag?");
    expect(last(flare)).toMatchObject({ kind: "lesson", sources: [{ lesson: "Density Altitude" }] });
    expect(getLibrary).toHaveBeenCalledTimes(1);
    expect(flare.getState().busy).toBe(false);
  });

  it("looks for the model only when a question needs it, and before the answer appears", async () => {
    const flare = await open();
    const shown = [];
    vi.spyOn(writer, "check").mockImplementation(async () => shown.push(last(flare).from));
    await flare.send("What is drag?", data);
    expect(shown).toEqual([]);
    await flare.send("How can I stay focused?", data);
    expect(shown).toEqual(["you"]);
    expect(last(flare).from).toBe("flare");
  });

  it("can get ready before the first question", async () => {
    const flare = await open();
    await flare.prepare();
    await flare.send("What is drag?", data);
    expect(last(flare).kind).toBe("lesson");
    expect(getLibrary).toHaveBeenCalledTimes(1);
  });

  it("remembers what \"that\" is, for one message", async () => {
    const flare = await open();
    await flare.send("What is density altitude?", data);
    await flare.send("say that simpler", data);
    expect(last(flare)).toMatchObject({ kind: "lesson", sources: [{ lesson: "Density Altitude" }] });
    await flare.send("hi", data);
    await flare.send("say that simpler", data);
    expect(last(flare).kind).toBe("fixed");
  });

  it("tries the lessons again after a lost connection", async () => {
    getLibrary.mockRejectedValueOnce(new Error("offline"));
    const flare = await open();
    await flare.send("What is drag?", data);
    expect(last(flare).text).toMatch(/connection/);
    await flare.send("What is drag?", data);
    expect(last(flare).kind).toBe("lesson");
  });

  it("ignores nothing typed, and cuts what is too long", async () => {
    const flare = await open();
    await flare.send("   ", data);
    expect(texts(flare)).toEqual([]);
    await flare.send("a".repeat(9000), data);
    expect(texts(flare)[0]).toHaveLength(500);
  });

  it("takes one question at a time", async () => {
    const flare = await open();
    const first = flare.send("What is drag?", data);
    await flare.send("What is lift?", data);
    await first;
    expect(texts(flare).filter((t) => t.startsWith("What is"))).toEqual(["What is drag?"]);
  });
});

describe("what stays on the device", () => {
  it("keeps the chat, without what was meant for the model", async () => {
    const flare = await open();
    await flare.send(STUDY, data);
    expect(JSON.stringify(saved)).not.toContain("system");
    const again = await open();
    expect(texts(again)).toEqual(texts(flare));
    await again.send("What is drag?", data);
    const ids = again.getState().messages.map((m) => m.id);
    expect(new Set(ids).size).toBe(4);
  });

  it.each([
    ["not messages", [null, 7]],
    ["a message without text", [{ id: 1, from: "flare" }]],
    ["sources that aren't a list", [{ id: 1, from: "flare", text: "x", sources: "no" }]],
    ["a source without sections", [{ id: 1, from: "flare", text: "x", sources: [{ lesson: "L" }] }]],
    ["a link that leaves PilotPip", [{ id: 1, from: "flare", text: "x", links: [{ href: "javascript:alert(1)", label: "x" }] }]],
    ["a source that leaves PilotPip", [{ id: 1, from: "flare", text: "x", sources: [{ lesson: "L", sections: [], href: "//example.com" }] }]],
  ])("starts afresh when the saved chat is damaged: %s", async (_, messages) => {
    let record = { format: 1, learner: "me", messages };
    const chats = createChats({ get: async () => record, put: async () => {}, delete: async () => (record = undefined) });
    expect(await chats.open("me")).toEqual([]);
    expect(record).toBeUndefined();
  });

  it("marks what is new, so only that is animated, and never saves the mark", async () => {
    const flare = await open();
    await flare.send("What is drag?", data);
    expect(flare.getState().messages.map((m) => m.fresh)).toEqual([true, true]);
    expect(JSON.stringify(saved)).not.toContain("fresh");
    flare.settle();
    expect(flare.getState().messages.some((m) => m.fresh)).toBe(false);
    const before = flare.getState();
    flare.settle();
    expect(flare.getState()).toBe(before); // nothing new, nothing to redraw
  });
  it("deletes it when somebody else learns here", async () => {
    await (await open("user:1")).send("What is my streak?", data);
    expect(saved.learner).toBe("user:1");
    expect(texts(await open("guest"))).toEqual([]);
    expect(saved).toBeUndefined();
  });

  it("never shows or saves an answer under another learner", async () => {
    let arrive;
    getLibrary = () => new Promise((resolve) => (arrive = () => resolve(library)));
    const flare = await open("user:1");
    const sending = flare.send("What is drag?", data);
    await flare.setLearner("guest");
    arrive();
    await sending;
    expect(texts(flare)).toEqual([]);
    expect(flare.getState().busy).toBe(false);
    expect(saved).toBeUndefined();
  });

  it("doesn't put a late answer into a cleared chat", async () => {
    let arrive;
    getLibrary = () => new Promise((resolve) => (arrive = () => resolve(library)));
    const flare = await open();
    const sending = flare.send("What is drag?", data);
    await flare.clearChat();
    arrive();
    await sending;
    expect(texts(flare)).toEqual([]);
    expect(saved).toBeUndefined();
  });

  it("stays short", async () => {
    const flare = await open();
    for (let i = 0; i < 40; i++) await flare.send("hi", data);
    expect(flare.getState().messages).toHaveLength(60);
    expect(saved.messages).toHaveLength(60);
  });

  it("can be cleared, and all of Flare's data with it", async () => {
    const flare = await open();
    await flare.send("hi", data);
    await flare.clearChat();
    expect([texts(flare), saved]).toEqual([[], undefined]);
    expect(writer.remove).not.toHaveBeenCalled();
    await flare.send("hi", data);
    await flare.clearAll();
    expect([texts(flare), saved]).toEqual([[], undefined]);
    expect(writer.remove).toHaveBeenCalledTimes(1);
  });

  it("works where the browser refuses storage", async () => {
    const no = async () => Promise.reject(new Error("SecurityError"));
    const flare = createFlare({ writer, chats: createChats({ get: no, put: no, delete: no }), getLibrary });
    await flare.setLearner("guest");
    await flare.send("What is drag?", data);
    expect(last(flare).kind).toBe("lesson");
    await flare.clearChat();
  });
});

describe("the model", () => {
  it("isn't touched without a download: our own tips are shown", async () => {
    const flare = await open();
    await flare.send(STUDY, data);
    expect(writer.write).not.toHaveBeenCalled();
    expect(writer.start).not.toHaveBeenCalled();
    expect(last(flare)).toMatchObject({ kind: "general", text: expect.stringContaining("Mixed practice") });
    expect(last(flare).note).toBeUndefined();
  });

  it("writes study help, labelled as general", async () => {
    writer = fakeWriter("stored", ["Take", "Take a short", "Take a short break."]);
    const flare = await open();
    const seen = [];
    flare.subscribe(() => seen.push(last(flare)?.text));
    await flare.send(STUDY, data);
    expect(seen).toContain("Take a");
    expect(last(flare)).toMatchObject({ text: "Take a short break.", written: true, note: "General answer, not from PilotPip lessons. It can be wrong.", links: [] });
  });

  it("is used by a question that comes before Flare has looked for the download", async () => {
    writer = fakeWriter("checking", ["Take breaks."]);
    writer.check = async () => writer.start();
    const flare = await open();
    await flare.send(STUDY, data);
    expect(last(flare).text).toBe("Take breaks.");
  });

  it("is never asked about flying", async () => {
    writer = fakeWriter("ready", ["x"]);
    const flare = await open();
    for (const text of ["What is drag?", "Is it safe to fly near a thunderstorm?", "What is ETOPS?", "What is my weakest topic?", "say that simpler"]) await flare.send(text, data);
    expect(writer.write).not.toHaveBeenCalled();
  });

  it("is cut off when it turns to flying, and our tips take its place", async () => {
    writer = fakeWriter("ready", ["Imagine that you", "Imagine that you are a pilot who", "Imagine that you are a pilot who flies low."]);
    const flare = await open();
    await flare.send(STUDY, data);
    expect(writer.stop).toHaveBeenCalledTimes(1);
    expect(last(flare).text).toContain("Mixed practice");
    expect(last(flare).written).toBeFalsy();
    expect(JSON.stringify(saved)).not.toContain("pilot who");
  });

  it("leaves our tips when it fails or says nothing", async () => {
    writer = { ...fakeWriter("ready"), write: async () => Promise.reject(new Error("engine")) };
    let flare = await open();
    await flare.send(STUDY, data);
    expect(last(flare)).toMatchObject({ text: expect.stringContaining("Mixed practice"), writing: false });
    writer = fakeWriter("ready", [" "]);
    flare = await open("user:2");
    await flare.send(STUDY, data);
    expect(last(flare).text).toContain("Mixed practice");
    expect(flare.getState().busy).toBe(false);
  });

  it("answers the waiting question once it is downloaded", async () => {
    writer = fakeWriter("offered", ["Take breaks."]);
    const flare = await open();
    await flare.send(STUDY, data);
    await flare.getWriter();
    expect(writer.start).toHaveBeenCalledTimes(1);
    expect(last(flare).text).toBe("Take breaks.");
    await flare.getWriter(); // and only once
    expect(writer.write).toHaveBeenCalledTimes(1);
  });
});
