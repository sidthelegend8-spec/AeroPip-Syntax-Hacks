import { describe, expect, it, vi } from "vitest";
import { createRadio } from "../radio";
import { isQuiet, toMono } from "../sound";

const tick = () => new Promise((r) => setTimeout(r));
const speech = Float32Array.from({ length: 16000 }, (_, i) => Math.sin(i / 5) * 0.2);

function setUp({ mic, reads = speech } = {}) {
  const workers = [];
  const createWorker = () => {
    const worker = { sent: [], postMessage: (m) => worker.sent.push(m), terminate: vi.fn(), say: (data) => worker.onmessage({ data }) };
    workers.push(worker);
    return worker;
  };
  const recording = { stop: vi.fn(async () => speech) };
  const microphone = { live: () => true, record: vi.fn(() => recording), level: () => 0.5, close: vi.fn() };
  const openMicrophone = vi.fn(mic ?? (async () => microphone));
  const radio = createRadio({ createWorker, openMicrophone, readClip: async () => reads });
  return { radio, workers, microphone, openMicrophone, recording };
}
async function switchedOn(options) {
  const all = setUp(options);
  const on = all.radio.turnOn();
  await tick();
  all.workers[0].say({ type: "ready" });
  await on;
  return all;
}

describe("the radio", () => {
  it("downloads nothing and opens no microphone before it is switched on", () => {
    const { radio, workers, openMicrophone } = setUp();
    expect(radio.getState()).toMatchObject({ power: "off", mic: "closed" });
    expect(workers).toHaveLength(0);
    expect(openMicrophone).not.toHaveBeenCalled();
  });

  it("shows the download, starts, and is on", async () => {
    const { radio, workers } = setUp();
    const on = radio.turnOn();
    expect(radio.getState().power).toBe("downloading");
    workers[0].say({ type: "progress", done: 5, total: 10 });
    expect(radio.getState()).toMatchObject({ done: 5, total: 10 });
    workers[0].say({ type: "starting" });
    expect(radio.getState().power).toBe("starting");
    workers[0].say({ type: "ready" });
    await on;
    expect(radio.getState()).toMatchObject({ power: "on", mic: "open" });
  });

  it("turns a spoken call into text", async () => {
    const { radio, workers } = await switchedOn();
    expect(radio.startTalking()).toBe(true);
    expect(radio.getState().doing).toBe("listening");
    const heard = radio.stopTalking();
    await tick();
    expect(radio.getState().doing).toBe("thinking");
    const { id } = workers[0].sent.at(-1);
    workers[0].say({ type: "heard", id, text: "Runway 4", ms: 600 });
    expect(await heard).toEqual({ text: "Runway 4", ms: 600 });
    expect(radio.getState().doing).toBeNull();
  });

  it("does not bother the model with silence", async () => {
    const all = await switchedOn();
    all.recording.stop.mockResolvedValue(new Float32Array(16000));
    all.radio.startTalking();
    expect(await all.radio.stopTalking()).toEqual({ quiet: true });
    expect(all.workers[0].sent.filter((m) => m.type === "hear")).toHaveLength(0);
  });

  it("works from a recording when the microphone is blocked", async () => {
    const { radio, workers } = await switchedOn({ mic: async () => Promise.reject(new Error("blocked")) });
    expect(radio.getState()).toMatchObject({ power: "on", mic: "blocked" });
    expect(radio.startTalking()).toBe(false);
    const heard = radio.hearClip("/radio/x.mp3");
    await tick();
    workers[0].say({ type: "heard", id: workers[0].sent.at(-1).id, text: "Hello", ms: 1 });
    expect((await heard).text).toBe("Hello");
  });

  it("says why it could not start, and can be tried again", async () => {
    const { radio, workers, microphone } = setUp();
    const on = radio.turnOn();
    await tick();
    workers[0].say({ type: "error", reason: "network" });
    await on;
    expect(radio.getState()).toMatchObject({ power: "off", problem: "network", mic: "closed" });
    expect(microphone.close).toHaveBeenCalled();
    radio.turnOn();
    expect(workers).toHaveLength(2);
    expect(radio.getState().problem).toBeNull();
  });

  it("survives a model that breaks in the middle of a call", async () => {
    const { radio, workers } = await switchedOn();
    radio.startTalking();
    const heard = radio.stopTalking();
    await tick();
    workers[0].say({ type: "error", id: workers[0].sent.at(-1).id, reason: "engine" });
    expect(await heard).toEqual({ failed: true });
    expect(radio.getState()).toMatchObject({ power: "off", problem: "engine", doing: null });
  });

  it("closes the microphone when it is switched off, even while the browser is still asking for it", async () => {
    let allow;
    const microphone = { close: vi.fn(), live: () => true };
    const { radio, workers } = setUp({ mic: () => new Promise((r) => (allow = () => r(microphone))) });
    radio.turnOn();
    radio.turnOff();
    allow();
    await tick();
    expect(microphone.close).toHaveBeenCalled();
    expect(workers[0].terminate).toHaveBeenCalled();
    expect(radio.getState()).toMatchObject({ power: "off", mic: "closed" });
  });
});

describe("sound", () => {
  it("mixes channels into one", () => {
    expect([...toMono([Float32Array.of(1, 0), Float32Array.of(0, 0.5)])]).toEqual([0.5, 0.25]);
  });
  it("tells silence from a quiet voice", () => {
    expect(isQuiet(new Float32Array(8000))).toBe(true);
    expect(isQuiet(speech.map((v) => v * 0.1))).toBe(false);
    expect(isQuiet(speech.slice(0, 1000)), "too short to be a call").toBe(true);
  });
});
