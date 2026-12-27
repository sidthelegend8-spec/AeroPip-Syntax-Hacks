// Runs the speech model away from the page, so the page never freezes. next.config.mjs gives this file its own rules: it
// can reach this site and nothing else, so a recording could not leave the device even if this file tried to send it.
//
// in:  { type: "load", model }            { type: "hear", id, sound }   sound: 16,000 numbers a second
// out: { type: "progress", done, total }  { type: "starting" }  { type: "ready" }
//      { type: "heard", id, text, ms }    { type: "error", id?, reason }
import { download, modelFetch } from "./download.js";
import { env, pipeline } from "./engine/4.3.2/transformers.min.js";

const engine = new URL("./engine/4.3.2/", import.meta.url).href;
env.backends.onnx.wasm.wasmPaths = { mjs: `${engine}ort-wasm-simd-threaded.asyncify.mjs`, wasm: `${engine}ort-wasm-simd-threaded.asyncify.wasm` };
env.backends.onnx.wasm.numThreads = 1; // one core answers in under a second, and works in every browser
env.allowRemoteModels = false;
env.allowLocalModels = true;
env.localModelPath = "/voice/local/"; // only a name: modelFetch answers from the checked pieces
env.useBrowserCache = false;
env.useWasmCache = false;

const SECOND = 16_000;
const TOKENS_A_SECOND = 6; // pieces of words. More than anyone says, and it keeps the model from rambling on after noise.
let listen;

async function load({ model }) {
  await download(model, { onProgress: (done, total) => postMessage({ type: "progress", done, total }) });
  postMessage({ type: "starting" });
  env.fetch = modelFetch(model);
  listen = await pipeline("automatic-speech-recognition", model.repo, { device: "wasm", dtype: "q8" });
  await listen(new Float32Array(SECOND), { max_new_tokens: 2 }); // the first run is slow, so nobody should wait for it
  postMessage({ type: "ready" });
}

async function hear({ id, sound }) {
  const start = performance.now();
  const { text } = await listen(sound, { max_new_tokens: Math.min(90, 12 + Math.ceil((sound.length / SECOND) * TOKENS_A_SECOND)) });
  postMessage({ type: "heard", id, text: text.trim(), ms: Math.round(performance.now() - start) });
}

const REASONS = ["network", "checksum"];
const failed = (id) => (error) => postMessage({ type: "error", id, reason: REASONS.includes(error?.message) ? error.message : "engine" });

self.onmessage = ({ data }) => {
  if (data.type === "load") load(data).catch(failed());
  if (data.type === "hear") hear(data).catch(failed(data.id));
};
