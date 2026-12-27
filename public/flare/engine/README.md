# The program that runs Flare's language model

Our own copy, so no other website can change what runs on PilotPip.

| File in `4.3.2/` | From | License |
|---|---|---|
| `transformers.min.js` | [@huggingface/transformers 4.3.2](https://www.npmjs.com/package/@huggingface/transformers/v/4.3.2), `dist/` | Apache 2.0 |
| `ort-wasm-simd-threaded.asyncify.mjs`, `.wasm` | [onnxruntime-web 1.31.0-dev.20260914-8d85527a0](https://www.npmjs.com/package/onnxruntime-web/v/1.31.0-dev.20260914-8d85527a0), `dist/`, the version transformers.js asks for | MIT |

`src/lib/flare/__tests__/model.test.js` holds each file's SHA-256 and fails if one changes.

**To update:** `npm audit` does not see these files, so check for new versions and security notices by hand. Download both
packages with `npm pack`, copy the files into a folder named after the new version, change the version in `../worker.js`,
the size in `src/lib/flare/model.js` and the fingerprints in the test, then try Flare in a browser with and without a
graphics chip.
