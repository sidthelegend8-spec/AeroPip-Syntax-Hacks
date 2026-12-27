import { remove, stored } from "../../../public/flare/download.js";
import { MODELS, downloadBytes } from "./model";

// Looks after the language model: may this device have it, is it downloaded, is it running. The model itself runs in
// public/flare/worker.js. Nothing is downloaded until `start` is called, and that takes a tap on a button with the size.

const FAILED = "pilotpip.flare.failed";
/** The model took up to 2.2 GB while starting in our test. Browsers round memory down to 4 or 8. */
const MEMORY_GB = 8;
const SLOW = { firstMs: 8000, perSecond: 4 };

const isPhone = ({ userAgentData, userAgent = "", platform = "", maxTouchPoints = 0 }) =>
  Boolean(userAgentData?.mobile) || /Android|iPhone|iPad|iPod/.test(userAgent) || (/Mac/.test(platform) && maxTouchPoints > 1);

/** @returns {Promise<{ device: "webgpu" | "wasm" } | { device: null, why: "phone" | "memory" | "browser" | "failed" }>} */
export async function chooseDevice({ navigator, caches }, failed = []) {
  if (isPhone(navigator)) return { device: null, why: "phone" };
  if (navigator.deviceMemory < MEMORY_GB) return { device: null, why: "memory" };
  if (!caches) return { device: null, why: "browser" };
  if (!failed.includes("webgpu")) {
    const chip = await navigator.gpu?.requestAdapter().catch(() => null);
    // Our graphics version uses half-precision numbers. A "fallback" chip is only the processor pretending.
    if (chip?.features.has("shader-f16") && !chip.info?.isFallbackAdapter) return { device: "webgpu" };
  }
  return failed.includes("wasm") ? { device: null, why: "failed" } : { device: "wasm" };
}

/**
 * `status`: checking, unavailable (`why`), offered (`bytes`, maybe a `problem`), downloading (`done`, `total`),
 * starting, stored (downloaded, not running), ready, writing.
 */
export function createWriter({ createWorker, browser }) {
  let state = { status: "checking" };
  let worker = null;
  let looking = null; // the first `check`
  let starting = null; // { promise, finish }
  let job = null; // { id, onText, resolve, reject }
  let jobs = 0;
  const listeners = new Set();

  const set = (change) => {
    state = { ...state, ...change };
    listeners.forEach((run) => run());
  };

  // A start that kills the page leaves its mark behind, so the next visit doesn't walk into the same trap.
  const failed = () => {
    try {
      return JSON.parse(browser.localStorage.getItem(FAILED)) ?? [];
    } catch {
      return [];
    }
  };
  const mark = (device, on) => {
    const list = failed().filter((d) => d !== device);
    try {
      if (on || list.length) browser.localStorage.setItem(FAILED, JSON.stringify(on ? [...list, device] : list));
      else browser.localStorage.removeItem(FAILED);
    } catch {
      // Storage is blocked. Then there is no memory of a crash, which only costs another try.
    }
  };
  browser.addEventListener("pagehide", () => state.status === "starting" && mark(state.device, false));

  const end = () => {
    worker?.terminate();
    worker = null;
  };

  async function check(problem = null) {
    const choice = await chooseDevice(browser, failed());
    if (!choice.device) return set({ status: "unavailable", device: null, why: choice.why, problem });
    try {
      const here = await stored(MODELS[choice.device], browser);
      set({ status: here ? "stored" : "offered", device: choice.device, bytes: downloadBytes(choice.device), problem });
    } catch {
      set({ status: "unavailable", device: null, why: "browser", problem }); // private windows can refuse storage
    }
  }

  const finishStart = (ok) => {
    starting?.finish(ok);
    starting = null;
  };

  async function giveUp(reason) {
    end();
    // The mark stays for "engine", so `check` picks the next best way to run it.
    if (reason !== "engine") mark(state.device, false);
    await check(reason === "stopped" ? null : reason);
    finishStart(false);
  }

  function hear({ data }) {
    // A finished download reports its pieces too, while they are checked for. That is not worth showing.
    if (data.type === "progress" && state.status === "downloading") set({ done: data.done, total: data.total });
    if (data.type === "starting") {
      mark(state.device, true);
      set({ status: "starting" });
    }
    if (data.type === "ready") {
      mark(state.device, false);
      set({ status: "ready", stats: data.stats, problem: null });
      finishStart(true);
    }
    if (data.type === "text" && data.id === job?.id) job.onText(data.text);
    if (data.type === "done" && data.id === job?.id) {
      const { stats } = data;
      set({ status: "ready", speed: stats, slow: stats.firstMs > SLOW.firstMs || (stats.perSecond ?? Infinity) < SLOW.perSecond });
      job.resolve(stats);
      job = null;
    }
    if (data.type === "error") {
      if (!job) return giveUp(data.reason);
      end();
      set({ status: "stored" });
      job.reject(new Error(data.reason));
      job = null;
    }
  }

  async function begin() {
    await (looking ??= check());
    if (state.status !== "offered" && state.status !== "stored") return finishStart(false);
    if (state.status === "offered") {
      const { quota, usage } = (await browser.navigator.storage?.estimate?.().catch(() => null)) ?? {};
      if (quota - usage < state.bytes) {
        set({ problem: "space" });
        return finishStart(false);
      }
    }
    set({ status: state.status === "stored" ? "starting" : "downloading", done: 0, total: 0, problem: null });
    worker = createWorker();
    worker.onmessage = hear;
    worker.onerror = (event) => {
      event.preventDefault?.();
      if (job) hear({ data: { type: "error", reason: "engine" } });
      else giveUp("network"); // its own files didn't arrive
    };
    worker.postMessage({ type: "load", model: MODELS[state.device], device: state.device });
  }

  /** Downloads what is missing and starts the model. True once it can write. */
  function start() {
    if (state.status === "ready" || state.status === "writing") return Promise.resolve(true);
    if (!starting) {
      let finish;
      const promise = new Promise((resolve) => (finish = resolve));
      starting = { promise, finish };
      begin();
    }
    return starting.promise;
  }

  return {
    getState: () => state,
    subscribe(run) {
      listeners.add(run);
      return () => listeners.delete(run);
    },
    check: () => (looking ??= check()),
    start,

    /** @returns the speed. Rejects if the model can't run. `onText` gets the whole answer so far, each time. */
    async write({ messages, words }, onText) {
      if (!(await start())) throw new Error(state.problem ?? "stopped");
      return new Promise((resolve, reject) => {
        job = { id: ++jobs, onText, resolve, reject };
        set({ status: "writing" });
        worker.postMessage({ type: "write", id: job.id, messages, words });
      });
    },

    /** Stops the download, or the answer. */
    stop() {
      if (state.status === "starting") giveUp("stopped");
      else worker?.postMessage({ type: "stop" });
    },

    /** Gives the memory back. The download stays. */
    sleep() {
      if (state.status !== "ready") return;
      end();
      set({ status: "stored" });
    },

    /** Deletes the download. */
    async remove() {
      end();
      finishStart(false);
      job?.reject(new Error("stopped"));
      job = null;
      try {
        browser.localStorage.removeItem(FAILED);
        await remove(browser);
      } catch {
        // Blocked storage has nothing in it.
      }
      set({ stats: undefined, speed: undefined, slow: false });
      await check();
    },
  };
}
