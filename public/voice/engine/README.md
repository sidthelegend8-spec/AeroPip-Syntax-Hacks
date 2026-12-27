# The program that runs the speech model

Our own copy, so no other website can change what runs here.

| File in `4.3.2/` | From | License |
|---|---|---|
| `transformers.min.js` | [@huggingface/transformers 4.3.2](https://www.npmjs.com/package/@huggingface/transformers/v/4.3.2), `dist/` | Apache 2.0 |
| `ort-wasm-simd-threaded.asyncify.mjs`, `.wasm` | [onnxruntime-web 1.31.0-dev.20260914-8d85527a0](https://www.npmjs.com/package/onnxruntime-web/v/1.31.0-dev.20260914-8d85527a0), `dist/`, the version transformers.js asks for | MIT |

`src/lib/voice/__tests__/model.test.js` holds each file's SHA-256 and fails if one changes. `npm audit` does not see these
files, so security notices for them have to be checked by hand.
