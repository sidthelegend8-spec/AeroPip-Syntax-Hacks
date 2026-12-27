// The speech model: Moonshine base by Useful Sensors, open, MIT license, in the smaller ONNX form made for browsers.
// https://huggingface.co/onnx-community/moonshine-base-ONNX
//
// Pinned to one exact version. scripts/get-voice-model.mjs puts it in public/voice/model/ in pieces of 16 MB, and the
// browser checks each piece against the SHA-256 here before it uses it. Three other models were tested: see README.md.

export const VOICE_MODEL = {
  repo: "onnx-community/moonshine-base-ONNX",
  revision: "b1e9b6aae3c3c7298f10c3798393fdf38e8fbbad",
  host: "/voice/model/b1e9b6aa",
  box: "aeropip-voice",
  files: [
    { path: "config.json", size: 922, pieces: ["+rckHR6fxsI3DExt+12nm7VNZ+2atrUHrFHSnSq+AdE="] },
    { path: "generation_config.json", size: 147, pieces: ["+bP3EbV7597y5QqJQvZPNu4KVfrVuE/5Omh7bFvMHUQ="] },
    { path: "preprocessor_config.json", size: 128, pieces: ["+kOnAX74XNHQ+6DZqud8itsWmQrm8REVYx9B7F2Kpnk="] },
    { path: "tokenizer.json", size: 3761754, pieces: ["e5E0BL3QOa9HVngyGK9EQLwH+31tgljWd+NPlbPsQW8="] },
    { path: "tokenizer_config.json", size: 135735, pieces: ["7a7jlFZdQo6pimY65yCc3P7vxVhcQtelcP98mG3yzRU="] },
    { path: "onnx/encoder_model_quantized.onnx", size: 20513063, pieces: ["0GKDSIAtfl7Pz/W+eNQ4nE4OP9ttdAtzjh7vIHR9Dmk=", "iaM/NHzhzgWABl6Fl5cn3HOihrGyWKANv7wMsntU2Cs="] },
    { path: "onnx/decoder_model_merged_quantized.onnx", size: 42498870, pieces: ["2AXYb0QuDmy4br0OLorfdQNpipOw36+7izOLX23vWDU=", "AQqVYpIJWA9N0g7wUGHT3gcIgvpPtpihHOe2epfh4aY=", "xKzyM17OJ3WaZVIlOWHnsk8Vs1kGUEBBLM8LnxrLqhw="] },
  ],
};

/** The program that runs it, from public/voice/engine. */
const ENGINE_BYTES = 27_502_751;

export const VOICE_BYTES = VOICE_MODEL.files.reduce((sum, file) => sum + file.size, ENGINE_BYTES);
