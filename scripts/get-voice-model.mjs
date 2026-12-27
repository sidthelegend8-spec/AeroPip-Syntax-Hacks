// Puts the speech model into public/voice/model/, so visitors get it from our own site. Runs before "npm run dev" and
// "npm run build", and does nothing when the files are already there. It takes one exact version from Hugging Face and
// checks every piece against the fingerprints in src/lib/voice/model.mjs.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { piecesOf } from "../public/voice/download.js";
import { VOICE_MODEL as model } from "../src/lib/voice/model.mjs";

const folder = join(fileURLToPath(new URL("../public", import.meta.url)), model.host);
const place = (file, i) => join(folder, `${file.path}.${i}`);

async function get(file) {
  const pieces = piecesOf(model, file);
  if (pieces.every(({ i, from, to }) => existsSync(place(file, i)) && statSync(place(file, i)).size === to - from + 1)) return 0;
  const response = await fetch(`https://huggingface.co/${model.repo}/resolve/${model.revision}/${file.path}`);
  if (!response.ok) throw new Error(`${file.path}: Hugging Face answered ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  for (const { i, from, to, sha256 } of pieces) {
    const piece = bytes.subarray(from, to + 1);
    if (createHash("sha256").update(piece).digest("base64") !== sha256) throw new Error(`${file.path}: piece ${i} is not the file we tested`);
    mkdirSync(dirname(place(file, i)), { recursive: true });
    writeFileSync(place(file, i), piece);
  }
  return bytes.length;
}

const sizes = await Promise.all(model.files.map(get));
const total = sizes.reduce((a, b) => a + b, 0);
console.log(total ? `Speech model downloaded: ${Math.round(total / 1e6)} MB.` : "Speech model is already here.");
