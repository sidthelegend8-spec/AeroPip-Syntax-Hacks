// Prints the entry for src/lib/flare/model.js: every file of the model with its size and the SHA-256 of each 16 MB piece.
// Download the wanted files of one exact version into a folder first, then:
//   node scripts/flare-model.mjs <folder> config.json generation_config.json tokenizer.json tokenizer_config.json onnx/model_q4f16.onnx
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PIECE } from "../public/flare/download.js";

const [folder, ...paths] = process.argv.slice(2);
const files = paths.map((path) => {
  const bytes = readFileSync(join(folder, path));
  const pieces = [];
  for (let from = 0; from < bytes.length; from += PIECE) pieces.push(createHash("sha256").update(bytes.subarray(from, from + PIECE)).digest("base64"));
  return { path, size: bytes.length, pieces };
});
console.log(JSON.stringify(files, null, 2));
