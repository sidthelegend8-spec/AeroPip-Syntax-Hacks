// Makes favicon.ico and apple-icon.png from src/app/icon.svg. Only needed after the mark changes: node scripts/make-icons.mjs
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const app = new URL("../src/app/", import.meta.url);
const svg = readFileSync(new URL("icon.svg", app), "utf8");
const png = (source, size) => sharp(Buffer.from(source), { density: 1200 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

// An .ico file is a short table of contents followed by the pictures.
const HEAD = 6;
const ENTRY = 16;
const sizes = [16, 32, 48];
const pictures = await Promise.all(sizes.map((size) => png(svg, size)));
const table = Buffer.alloc(HEAD + ENTRY * sizes.length);
table.writeUInt16LE(1, 2);
table.writeUInt16LE(sizes.length, 4);
let start = table.length;
pictures.forEach((picture, i) => {
  const entry = HEAD + ENTRY * i;
  table.set([sizes[i], sizes[i], 0, 0, 1, 0, 32, 0], entry);
  table.writeUInt32LE(picture.length, entry + 8);
  table.writeUInt32LE(start, entry + 12);
  start += picture.length;
});
writeFileSync(new URL("favicon.ico", app), Buffer.concat([table, ...pictures]));

// Phones round the corners themselves.
writeFileSync(new URL("apple-icon.png", app), await png(svg.replace(' rx="7"', ""), 180));
