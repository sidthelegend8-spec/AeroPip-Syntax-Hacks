import { VOICE_MODEL } from "./model.mjs";
import { frame, isQuiet } from "./sound";

const OFF = { power: "off", mic: "closed", doing: null, done: 0, total: 0 };

/**
 * The practice radio: the speech model in its worker, and the microphone. Nothing is downloaded and nothing listens
 * until `turnOn`, which takes a tap on a button that names the size.
 *
 * State: `power` (off, downloading, starting, on), `mic` (closed, open, blocked, missing), `doing` (null, listening,
 * thinking), `done` and `total` while downloading, and `problem` after a failed start.
 */
export function createRadio({ createWorker, openMicrophone, readClip }) {
  let state = { ...OFF, problem: null };
  let worker = null;
  let microphone = null;
  let recording = null;
  let job = null; // { id, finish }
  let jobs = 0;
  let started = null; // resolves when the radio is on, or has given up
  const listeners = new Set();

  const set = (change) => {
    state = { ...state, ...change };
    listeners.forEach((run) => run());
  };

  function shutDown(problem) {
    worker?.terminate();
    microphone?.close();
    worker = microphone = recording = null;
    set({ ...OFF, problem });
    job?.finish({ failed: true });
    job = null;
    started?.finish();
    started = null;
  }

  async function connectMicrophone() {
    const mine = worker;
    try {
      const opened = await openMicrophone();
      if (worker !== mine || !mine) return opened.close(); // switched off while the browser was asking
      microphone = opened;
      set({ mic: "open" });
    } catch (error) {
      if (worker === mine && mine) set({ mic: error.message === "missing" ? "missing" : "blocked" });
    }
  }

  function onMessage({ data }) {
    if (data.type === "progress") set({ done: data.done, total: data.total });
    if (data.type === "starting") set({ power: "starting" });
    if (data.type === "ready") {
      set({ power: "on" });
      started?.finish();
      started = null;
    }
    if (data.type === "heard" && data.id === job?.id) {
      const { finish } = job;
      job = null;
      set({ doing: null });
      finish({ text: data.text, ms: data.ms });
    }
    if (data.type === "error") shutDown(data.reason);
  }

  function transcribe(sound) {
    if (!worker) return { failed: true };
    if (isQuiet(sound)) {
      set({ doing: null });
      return { quiet: true };
    }
    set({ doing: "thinking" });
    return new Promise((finish) => {
      job = { id: ++jobs, finish };
      const framed = frame(sound);
      worker.postMessage({ type: "hear", id: job.id, sound: framed }, [framed.buffer]);
    });
  }

  return {
    getState: () => state,
    subscribe(run) {
      listeners.add(run);
      return () => listeners.delete(run);
    },
    level: () => (state.doing === "listening" ? microphone.level() : 0),

    /** Downloads the model the first time, starts it, and asks for the microphone. */
    async turnOn() {
      if (state.power !== "off") return;
      let finish;
      const waiting = new Promise((resolve) => (finish = resolve));
      started = { finish };
      set({ ...OFF, power: "downloading", problem: null });
      worker = createWorker();
      worker.onmessage = onMessage;
      worker.onerror = (event) => {
        event.preventDefault?.();
        shutDown(state.power === "on" ? "engine" : "network"); // before that, its own files did not arrive
      };
      worker.postMessage({ type: "load", model: VOICE_MODEL });
      await Promise.all([waiting, connectMicrophone()]);
    },

    turnOff: () => shutDown(null),

    /** Asks for the microphone again, after it was blocked or unplugged. */
    retryMicrophone: connectMicrophone,

    /** @returns {boolean} whether it is recording now */
    startTalking() {
      if (state.power !== "on" || state.doing || !microphone) return false;
      if (!microphone.live()) {
        microphone.close();
        microphone = null;
        set({ mic: "closed" });
        connectMicrophone();
        return false;
      }
      recording = microphone.record();
      set({ doing: "listening" });
      return true;
    },

    /** @returns {Promise<{ text: string, ms: number } | { quiet: true } | { failed: true } | null>} */
    async stopTalking() {
      if (!recording) return null;
      const { stop } = recording;
      recording = null;
      try {
        return await transcribe(await stop());
      } catch {
        set({ doing: null }); // a recording this browser can't read
        return { quiet: true };
      }
    },

    /** The same with a recording from the site, for anyone without a microphone. */
    async hearClip(url) {
      if (state.power !== "on" || state.doing) return null;
      set({ doing: "thinking" });
      try {
        return await transcribe(await readClip(url));
      } catch {
        set({ doing: null });
        return { quiet: true };
      }
    },
  };
}
