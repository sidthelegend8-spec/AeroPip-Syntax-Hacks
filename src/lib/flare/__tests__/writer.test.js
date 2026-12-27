import { beforeEach, describe, expect, it, vi } from "vitest";
import { MODELS, downloadBytes } from "../model";
import { chooseDevice, createWriter } from "../writer";

const LAPTOP = { userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/150", platform: "Win32", maxTouchPoints: 0, deviceMemory: 8 };
const graphics = (features = ["shader-f16"], info = {}) => ({ requestAdapter: async () => ({ features: new Set(features), info }) });

function fakeBrowser(navigator = {}, { quota = 10e9 } = {}) {
  const saved = new Map();
  const boxes = new Map();
  const listeners = {};
  return {
    navigator: { ...LAPTOP, storage: { estimate: async () => ({ quota, usage: 0 }) }, ...navigator },
    localStorage: { getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, v), removeItem: (k) => saved.delete(k) },
    caches: { open: async (name) => boxes.get(name) ?? boxes.set(name, { items: new Map(), match: async (k) => boxes.get(name).items.get(k) }).get(name), has: async (name) => boxes.has(name), delete: async (name) => boxes.delete(name) },
    addEventListener: (name, run) => (listeners[name] = run),
    fire: (name) => listeners[name]?.(),
    fill: (device) => {
      const model = MODELS[device];
      const items = new Map(model.files.flatMap((f) => f.pieces.map((_, i) => [`/flare/model/${model.repo}/${model.revision}/${f.path}?piece=${i}`, true])));
      boxes.set("flare-model", { items, match: async (k) => items.get(k) });
    },
    boxes,
  };
}

class FakeWorker {
  sent = [];
  ended = false;
  postMessage(message) {
    this.sent.push(message);
  }
  terminate() {
    this.ended = true;
  }
  say(data) {
    this.onmessage({ data });
  }
}

let browser;
let workers;
const make = () => createWriter({ browser, createWorker: () => workers[workers.push(new FakeWorker()) - 1] });
const settle = () => new Promise((resolve) => setTimeout(resolve));
beforeEach(() => {
  browser = fakeBrowser({ gpu: graphics() });
  workers = [];
});

describe("which model a device gets", () => {
  const choose = (navigator, failed) => chooseDevice(fakeBrowser(navigator), failed);

  it("uses a graphics chip that can do the job, otherwise the processor", async () => {
    expect(await choose({ gpu: graphics() })).toEqual({ device: "webgpu" });
    expect(await choose({ gpu: graphics([]) })).toEqual({ device: "wasm" });
    expect(await choose({ gpu: graphics(["shader-f16"], { isFallbackAdapter: true }) })).toEqual({ device: "wasm" });
    expect(await choose({ gpu: { requestAdapter: async () => null } })).toEqual({ device: "wasm" });
    expect(await choose({ gpu: { requestAdapter: async () => Promise.reject(new Error("no")) } })).toEqual({ device: "wasm" });
    expect(await choose({})).toEqual({ device: "wasm" });
  });
  it("skips one that failed here before", async () => {
    expect(await choose({ gpu: graphics() }, ["webgpu"])).toEqual({ device: "wasm" });
    expect(await choose({ gpu: graphics() }, ["webgpu", "wasm"])).toEqual({ device: null, why: "failed" });
  });
  it("isn't offered on phones and tablets, which it was never tested on", async () => {
    for (const navigator of [
      { userAgentData: { mobile: true } },
      { userAgent: "Mozilla/5.0 (Linux; Android 15; Pixel 9) Chrome/150 Mobile" },
      { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X)" },
      { userAgent: "Mozilla/5.0 (Macintosh)", platform: "MacIntel", maxTouchPoints: 5 }, // an iPad says it is a Mac
    ])
      expect(await choose({ gpu: graphics(), ...navigator })).toEqual({ device: null, why: "phone" });
  });
  it("isn't offered with too little memory, or in a browser that can't keep it", async () => {
    expect(await choose({ gpu: graphics(), deviceMemory: 4 })).toEqual({ device: null, why: "memory" });
    expect(await choose({ gpu: graphics(), deviceMemory: undefined })).toEqual({ device: "webgpu" });
    expect(await chooseDevice({ ...fakeBrowser(), caches: undefined })).toEqual({ device: null, why: "browser" });
  });
});

describe("getting the model", () => {
  it("downloads nothing before it is asked to", async () => {
    const writer = make();
    await writer.check();
    expect(writer.getState()).toMatchObject({ status: "offered", device: "webgpu", bytes: downloadBytes("webgpu") });
    expect(workers).toHaveLength(0);
  });

  it("looks only once, however often it is asked", async () => {
    const look = vi.spyOn(browser.navigator.gpu, "requestAdapter");
    const writer = make();
    await Promise.all([writer.check(), writer.check()]);
    await writer.check();
    expect(look).toHaveBeenCalledTimes(1);
  });

  it("shows the download, starts, and is ready", async () => {
    const writer = make();
    await writer.check();
    const started = writer.start();
    await settle();
    expect(workers[0].sent).toEqual([{ type: "load", model: MODELS.webgpu, device: "webgpu" }]);
    workers[0].say({ type: "progress", done: 5, total: 10 });
    expect(writer.getState()).toMatchObject({ status: "downloading", done: 5, total: 10 });
    workers[0].say({ type: "starting" });
    expect(writer.getState().status).toBe("starting");
    workers[0].say({ type: "ready", stats: { device: "webgpu", loadMs: 1 } });
    expect(await started).toBe(true);
    expect(writer.getState()).toMatchObject({ status: "ready", stats: { loadMs: 1 } });
  });

  it("knows a finished download and starts it only when needed", async () => {
    browser.fill("webgpu");
    const writer = make();
    await writer.check();
    expect(writer.getState().status).toBe("stored");
    expect(workers).toHaveLength(0);
    const started = writer.start();
    await settle();
    workers[0].say({ type: "progress", done: 10, total: 10 });
    expect(writer.getState().status).toBe("starting");
    writer.stop();
    expect(await started).toBe(false);
    expect(workers[0].ended).toBe(true);
    expect(writer.getState()).toMatchObject({ status: "stored", problem: null });
  });

  it("can be stopped, and says why it failed", async () => {
    const writer = make();
    await writer.check();
    const first = writer.start();
    await settle();
    writer.stop();
    expect(workers[0].sent.at(-1)).toEqual({ type: "stop" });
    workers[0].say({ type: "error", reason: "stopped" });
    expect(await first).toBe(false);
    expect(writer.getState()).toMatchObject({ status: "offered", problem: null });

    const second = writer.start();
    await settle();
    workers.at(-1).say({ type: "error", reason: "network" });
    expect(await second).toBe(false);
    expect(writer.getState()).toMatchObject({ status: "offered", problem: "network" });
  });

  it("won't start a download that doesn't fit", async () => {
    browser = fakeBrowser({ gpu: graphics() }, { quota: 100e6 });
    const writer = make();
    await writer.check();
    expect(await writer.start()).toBe(false);
    expect(workers).toHaveLength(0);
    expect(writer.getState()).toMatchObject({ status: "offered", problem: "space" });
  });

  it("offers the processor version when the graphics chip can't start it", async () => {
    const writer = make();
    await writer.check();
    const started = writer.start();
    await settle();
    workers[0].say({ type: "starting" });
    workers[0].say({ type: "error", reason: "engine" });
    expect(await started).toBe(false);
    expect(writer.getState()).toMatchObject({ status: "offered", device: "wasm", bytes: downloadBytes("wasm"), problem: "engine" });
    expect(workers[0].ended).toBe(true);
  });

  it("remembers a start that crashed the page, but not a page that was simply closed", async () => {
    const begin = async () => {
      const writer = make();
      await writer.check();
      writer.start();
      await settle();
      workers.at(-1).say({ type: "starting" });
    };
    await begin();
    browser.fire("pagehide");
    const closed = make();
    await closed.check();
    expect(closed.getState().device).toBe("webgpu");

    await begin(); // and now nothing: the page is gone
    const crashed = make();
    await crashed.check();
    expect(crashed.getState().device).toBe("wasm");
  });

  it("survives a worker that can't even load", async () => {
    const writer = make();
    await writer.check();
    const started = writer.start();
    await settle();
    workers[0].onerror({ preventDefault() {} });
    expect(await started).toBe(false);
    expect(writer.getState()).toMatchObject({ status: "offered", problem: "network" });
  });
});

describe("writing", () => {
  const ready = async () => {
    const writer = make();
    await writer.check();
    const started = writer.start();
    await settle();
    workers[0].say({ type: "ready", stats: {} });
    await started;
    return writer;
  };
  const job = { messages: [{ role: "user", content: "hi" }], words: 90, note: "x" };

  it("passes text on as it comes and ends with the speed", async () => {
    const writer = await ready();
    const seen = [];
    const done = writer.write(job, (text) => seen.push(text));
    await settle();
    const { id, ...sent } = workers[0].sent.at(-1);
    expect(sent).toEqual({ type: "write", messages: job.messages, words: 90 });
    expect(writer.getState().status).toBe("writing");
    workers[0].say({ type: "text", id, text: "Take" });
    workers[0].say({ type: "text", id: id + 99, text: "from an older question" });
    workers[0].say({ type: "text", id, text: "Take a break" });
    workers[0].say({ type: "done", id, stats: { firstMs: 100, perSecond: 20 } });
    expect(await done).toEqual({ firstMs: 100, perSecond: 20 });
    expect(seen).toEqual(["Take", "Take a break"]);
    expect(writer.getState()).toMatchObject({ status: "ready", speed: { perSecond: 20 }, slow: false });
  });

  it("says when this device is slow", async () => {
    const writer = await ready();
    const done = writer.write(job, () => {});
    await settle();
    workers[0].say({ type: "done", id: workers[0].sent.at(-1).id, stats: { firstMs: 12000, perSecond: 2 } });
    await done;
    expect(writer.getState().slow).toBe(true);
  });

  it("stops, and gives its memory back when nobody needs it", async () => {
    const writer = await ready();
    const done = writer.write(job, () => {});
    await settle();
    writer.stop();
    expect(workers[0].sent.at(-1)).toEqual({ type: "stop" });
    writer.sleep(); // still writing
    expect(workers[0].ended).toBe(false);
    workers[0].say({ type: "done", id: workers[0].sent.at(-2).id, stats: {} });
    await done;
    writer.sleep();
    expect(workers[0].ended).toBe(true);
    expect(writer.getState().status).toBe("stored");
  });

  it("fails cleanly when the model breaks while writing", async () => {
    const writer = await ready();
    const done = writer.write(job, () => {});
    await settle();
    workers[0].say({ type: "error", id: workers[0].sent.at(-1).id, reason: "engine" });
    await expect(done).rejects.toThrow("engine");
    expect(writer.getState().status).toBe("stored");
    expect(workers[0].ended).toBe(true);
  });

  it("removes the download, and forgets what failed", async () => {
    const writer = await ready();
    browser.fill("webgpu");
    browser.localStorage.setItem("pilotpip.flare.failed", '["wasm"]');
    await writer.remove();
    expect(browser.boxes.size).toBe(0);
    expect(browser.localStorage.getItem("pilotpip.flare.failed")).toBeNull();
    expect(writer.getState().status).toBe("offered");
    expect(workers[0].ended).toBe(true);
  });
});

it("tells the page about every change", async () => {
  const writer = make();
  const seen = vi.fn();
  writer.subscribe(seen);
  await writer.check();
  expect(seen).toHaveBeenCalled();
});
