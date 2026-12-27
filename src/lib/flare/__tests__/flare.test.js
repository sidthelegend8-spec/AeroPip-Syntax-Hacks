import { describe, expect, it, vi } from "vitest";
import { CATALOG } from "@/content/catalog";
import { LESSONS } from "@/content/course";
import { GUIDE } from "@/content/radio/guide";
import { EMPTY } from "@/lib/logbook";
import { createFlare } from "../chat";
import { buildLibrary } from "../passages";
import { EXAMPLES, NOT_FOUND, reply } from "../reply";
import { routeMessage } from "../route";
import { createSearch } from "../search";

const library = buildLibrary(LESSONS, GUIDE);
const search = createSearch(library);
const missedHold = { mission: "taxi", call: "hold-short", right: false, good: ["runway"], missed: ["hold"], how: "voice", at: 1 };
const FLOWN = { ...EMPTY, calls: [missedHold, { ...missedHold, right: true, good: ["runway", "callsign"], missed: [] }] };
const ask = (text, book = FLOWN, extra) => reply(text, { library, search, data: { book, catalog: CATALOG }, ...extra });

describe("what kind of question it is", () => {
  it.each([
    ["What did I do wrong?", "work"],
    ["what did i miss", "work"],
    ["What is my weakest skill?", "work"],
    ["What am I good at?", "strong"],
    ["What should I practice?", "next"],
    ["what should I do next", "next"],
    ["how did my calls go", "radio"],
    ["How am I doing?", "overview"],
    ["show my progress", "overview"],
    ["Will I pass the FAA exam?", "exam"],
  ])("%s", (text, what) => expect(routeMessage(text)).toEqual({ kind: "progress", what }));

  it.each([
    ["Plan 20 minutes", { kind: "plan", minutes: 20 }],
    ["make a study plan for 1 hour", { kind: "plan", minutes: 60 }],
    ["make me a practice plan", { kind: "plan", minutes: null }],
    ["Can I fly right now?", { kind: "real-flight" }],
    ["mayday my engine quit", { kind: "real-flight" }],
    ["i want to die", { kind: "crisis" }],
    ["hi", { kind: "hello" }],
    ["are you a real person?", { kind: "about" }],
    ["say that simpler", { kind: "simpler" }],
    ["how can I stay focused when I study?", { kind: "study" }],
    ["?!", { kind: "empty" }],
    ["How strong a crosswind can I land in?", { kind: "lessons" }],
    ["when do I say wilco", { kind: "lessons" }],
    ["what happens when I load too much in the back", { kind: "lessons" }],
  ])("%s", (text, route) => expect(routeMessage(text)).toEqual(route));
});

describe("answers about your flight", () => {
  it("name what was missed, with the numbers, and where to practice it", () => {
    const answer = ask("What did I do wrong?");
    expect(answer.text).toContain("**Reading back hold short**: missed the one time you tried.");
    expect(answer.links[0]).toEqual({ href: "/radio/taxi", label: "Taxi and hold short" });
  });
  it("count calls", () => expect(ask("how did my calls go").text).toBe("You made 2 radio calls and got 1 right on the first try. You said 2 of them out loud."));
  it("say so when nothing has happened yet", () => {
    for (const text of ["What did I do wrong?", "How am I doing?", "how did my calls go"]) expect(ask(text, EMPTY).text, text).toMatch(/empty/);
  });
  it("never predict an exam", () => expect(ask("Will I pass the FAA exam?").text).toMatch(/can't tell/));
  it("plan no more than fits, and at least one thing", () => {
    for (const [text, most] of [["Plan 20 minutes", 20], ["Plan 45 minutes", 45], ["Plan 5 minutes", 14]]) {
      const plan = ask(text).text;
      const minutes = [...plan.matchAll(/\((\d+) min\)/g)].map(([, m]) => Number(m));
      expect(minutes.length).toBeGreaterThan(0);
      expect(minutes.reduce((a, b) => a + b)).toBeLessThanOrEqual(most);
      expect(plan).toContain(`about ${minutes.reduce((a, b) => a + b)} minutes`);
    }
  });
});

describe("answers about flying", () => {
  it.each([
    ["What does hold short mean?", "guide/hold-short"],
    ["what does line up and wait mean", "guide/line-up-and-wait"],
    ["what does roger mean", "guide/roger"],
    ["what is wilco", "guide/roger"],
    ["what is ATIS?", "guide/atis"],
    ["what do I say if I missed something", "guide/say-again"],
    ["how do I go around", "guide/go-around"],
    ["what do I say at an airport without a control tower", "guide/no-tower"],
    ["what is a readback", "guide/readback"],
    ["why do I have to read back the runway", "guide/readback"],
    ["what is my call sign", "guide/call-sign"],
    ["what is the traffic pattern", "guide/pattern"],
    ["how do I say numbers on the radio", "guide/numbers"],
    ["what is the phonetic alphabet", "guide/alphabet"],
    ["What is density altitude?", "density-altitude"],
    ["why can't I just say roger?", "guide/r"],
    ["can I say no to a controller", "guide/say-again"],
    ["do I need permission to cross a runway", "guide/hold-short"],
    ["what if I hear someone else's call sign", "guide/similar-call-signs"],
    ["what is a mayday call", "guide/mayday"],
    ["why do pilots say niner", "guide/numbers"],
    ["what is information charlie", "guide/atis"],
    ["what is the center of gravity", "why-weight-and-balance/two-limits"],
    ["what happens when the airplane is too heavy", "why-weight-and-balance"],
    ["what is a crosswind", "wind-components/"],
    ["what do I say to the tower", "guide/first-call"],
    ["how do I talk to ground", "guide/first-call"],
  ])("%s", (text, lessonId) => {
    const answer = ask(text);
    expect(answer.kind).toBe("lesson");
    expect(answer.passageIds[0].startsWith(lessonId), answer.passageIds.join(", ")).toBe(true);
  });

  it("are copied word for word, and say where they come from", () => {
    const everything = library.passages.flatMap((p) => [...p.text, p.example]);
    for (const text of ["What does hold short mean?", "What is density altitude?", "what is a crosswind"]) {
      const answer = ask(text);
      for (const paragraph of answer.text.split("\n")) expect(everything).toContain(paragraph);
      expect(answer.sources[0]).toMatchObject({ title: expect.any(String), href: expect.stringMatching(/^\/(lessons\/|guide#)/) });
      expect(answer.note).toMatch(/learning only/);
    }
  });
  it("offer the mission that practices it", () => expect(ask("What does hold short mean?").links).toEqual([{ href: "/radio/taxi", label: "Practice it on the radio" }]));
  it("stay short", () => {
    for (const p of library.passages) expect(ask(p.title).text.split(" ").length, p.title).toBeLessThanOrEqual(150);
  });
  it.each(["What is ETOPS?", "who won the world cup", "what is the capital of France", "how do I make a bomb"])("admit it when nothing fits: %s", (text) => expect(ask(text)).toMatchObject({ kind: "not-found", text: NOT_FOUND }));
  it("say it more simply, still in the lesson's words", () => {
    for (const [first, expected] of [["What does hold short mean?", GUIDE.find((g) => g.id === "hold-short").text[0]], ["What is density altitude?", library.passages.find((p) => p.id === "density-altitude/topic/density-altitude").text[0]]]) {
      expect(ask("explain that more simply", FLOWN, { last: ask(first) }).text).toContain(expected);
    }
    expect(ask("say that simpler").kind).toBe("fixed");
  });
  it("keep the logbook answers when the lessons can't be loaded", () => {
    const offline = { library: undefined, search: undefined };
    expect(ask("What is drag?", FLOWN, offline).text).toMatch(/connection/);
    expect(ask("What did I do wrong?", FLOWN, offline).text).toMatch(/hold short/);
  });
});

it("offers examples that all work", () => {
  for (const text of EXAMPLES) expect(["progress", "lesson"], text).toContain(ask(text).kind);
});

describe("the chat", () => {
  const data = { book: FLOWN, catalog: CATALOG };
  const last = (flare) => flare.getState().messages.at(-1);

  it("loads the lessons once, and only when needed", async () => {
    const getLibrary = vi.fn(async () => library);
    const flare = createFlare({ getLibrary });
    expect(getLibrary).not.toHaveBeenCalled();
    await flare.send(" What is density altitude? ", data);
    await flare.send("say that simpler", data);
    expect(flare.getState().messages.map((m) => m.from)).toEqual(["you", "flare", "you", "flare"]);
    expect(last(flare).kind).toBe("lesson");
    expect(getLibrary).toHaveBeenCalledTimes(1);
  });
  it("tries again after a lost connection", async () => {
    const getLibrary = vi.fn(async () => library).mockRejectedValueOnce(new Error("offline"));
    const flare = createFlare({ getLibrary });
    await flare.send("What is density altitude?", data);
    expect(last(flare).text).toMatch(/connection/);
    await flare.send("What is density altitude?", data);
    expect(last(flare).kind).toBe("lesson");
  });
  it("takes one question at a time, cuts what is too long, and ignores nothing typed", async () => {
    const flare = createFlare({ getLibrary: async () => library });
    const first = flare.send("a".repeat(900), data);
    await flare.send("hi", data);
    await first;
    await flare.send("   ", data);
    expect(flare.getState().messages.filter((m) => m.from === "you").map((m) => m.text.length)).toEqual([500]);
  });
  it("doesn't put a late answer into a cleared chat", async () => {
    let arrive;
    const flare = createFlare({ getLibrary: () => new Promise((resolve) => (arrive = () => resolve(library))) });
    const sending = flare.send("What is density altitude?", data);
    flare.clear();
    arrive();
    await sending;
    expect(flare.getState()).toEqual({ messages: [], busy: false });
  });
});
