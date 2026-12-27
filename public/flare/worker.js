// Runs Flare's language model away from the page, so the page never freezes. next.config.mjs gives this file its own
// rules: it may reach Hugging Face for the model, and nothing else. What a learner types comes in from the page and the
// answer goes back to it. Neither goes anywhere else.
//
// in:  { type: "load", model, device }   { type: "write", id, messages, words }   { type: "stop" }
// out: { type: "progress", done, total }  { type: "starting" }  { type: "ready", stats }  { type: "text", id, text }
//      { type: "done", id, stats }        { type: "error", id?, reason }
import { download, modelFetch } from "./download.js";
import { AutoModelForCausalLM, AutoTokenizer, InterruptableStoppingCriteria, TextStreamer, env } from "./engine/4.3.2/transformers.min.js";

const engine = new URL("./engine/4.3.2/", import.meta.url).href;
env.backends.onnx.wasm.wasmPaths = { mjs: `${engine}ort-wasm-simd-threaded.asyncify.mjs`, wasm: `${engine}ort-wasm-simd-threaded.asyncify.wasm` };
env.allowRemoteModels = false;
env.allowLocalModels = true;
env.localModelPath = "/flare/model/";
env.useBrowserCache = false; // download.js keeps the files
env.useWasmCache = false;

let tokenizer;
let model;
let stopDownload;
const stopWriting = new InterruptableStoppingCriteria();
const since = (start) => Math.round(performance.now() - start);

async function load({ model: wanted, device }) {
  stopDownload = new AbortController();
  await download(wanted, { signal: stopDownload.signal, onProgress: (done, total) => postMessage({ type: "progress", done, total }) });
  postMessage({ type: "starting" });
  const start = performance.now();
  env.fetch = modelFetch(wanted);
  tokenizer = await AutoTokenizer.from_pretrained(wanted.repo);
  model = await AutoModelForCausalLM.from_pretrained(wanted.repo, { device, dtype: wanted.dtype });
  const loadMs = since(start);
  // The first run prepares the graphics chip. Better now than while somebody waits for an answer.
  const warm = performance.now();
  await model.generate({ ...tokenizer("Hello"), max_new_tokens: 2 });
  postMessage({ type: "ready", stats: { device, loadMs, warmMs: since(warm) } });
}

async function write({ id, messages, words }) {
  stopWriting.reset();
  const inputs = tokenizer.apply_chat_template(messages, { add_generation_prompt: true, return_dict: true });
  const start = performance.now();
  let first = null;
  let tokens = 0;
  let text = "";
  const streamer = new TextStreamer(tokenizer, {
    skip_prompt: true,
    skip_special_tokens: true,
    token_callback_function: () => {
      first ??= since(start);
      tokens++;
    },
    callback_function: (piece) => postMessage({ type: "text", id, text: (text += piece) }),
  });
  await model.generate({ ...inputs, max_new_tokens: Math.round(words * 1.5), do_sample: false, repetition_penalty: 1.1, streamer, stopping_criteria: stopWriting });
  const writing = since(start) - (first ?? 0);
  postMessage({ type: "done", id, stats: { firstMs: first, tokens, perSecond: tokens > 1 && writing > 0 ? Math.round(((tokens - 1) / writing) * 10000) / 10 : null, promptTokens: inputs.input_ids.dims.at(-1) } });
}

const REASONS = ["network", "checksum", "space", "stopped"];
const failed = (id) => (error) => postMessage({ type: "error", id, reason: REASONS.includes(error?.message) ? error.message : "engine", detail: String(error?.message ?? error).slice(0, 200) });

self.onmessage = ({ data }) => {
  if (data.type === "load") load(data).catch(failed());
  if (data.type === "write") write(data).catch(failed(data.id));
  if (data.type === "stop") {
    stopDownload?.abort();
    stopWriting.interrupt();
  }
};
