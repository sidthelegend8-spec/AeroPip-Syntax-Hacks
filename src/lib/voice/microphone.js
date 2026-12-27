import { decode } from "./sound";

// The microphone stays open while the radio is on. Opening it for each call would take a moment and cut off the first
// word. Nothing is recorded until the button is held, and a recording only ever lives in this tab's memory.

const LAST_WORD_MS = 200; // people let go of the button while they finish the last word

/** @throws an Error whose message is "blocked" or "missing" */
export async function openMicrophone() {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") throw new Error("missing");
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  } catch (error) {
    throw new Error(error.name === "NotFoundError" ? "missing" : "blocked", { cause: error });
  }

  const context = new AudioContext();
  const meter = context.createAnalyser();
  meter.fftSize = 512;
  context.createMediaStreamSource(stream).connect(meter);
  const wave = new Float32Array(meter.fftSize);

  return {
    /** False once the browser or the learner took the microphone away. */
    live: () => stream.getAudioTracks().some((track) => track.readyState === "live"),

    /** How loud it is right now, from 0 to 1. For the ring around the button. */
    level() {
      meter.getFloatTimeDomainData(wave);
      const loudness = Math.sqrt(wave.reduce((sum, v) => sum + v * v, 0) / wave.length);
      return Math.min(1, loudness * 7);
    },

    record() {
      context.resume();
      const recorder = new MediaRecorder(stream);
      const parts = [];
      recorder.ondataavailable = (event) => parts.push(event.data);
      const finished = new Promise((resolve) => (recorder.onstop = resolve));
      recorder.start();
      return {
        async stop() {
          await new Promise((resolve) => setTimeout(resolve, LAST_WORD_MS));
          if (recorder.state !== "inactive") recorder.stop();
          await finished;
          return decode(await new Blob(parts).arrayBuffer());
        },
      };
    },

    close() {
      stream.getTracks().forEach((track) => track.stop());
      context.close();
    },
  };
}
