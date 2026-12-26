// Makes favicon.ico, apple-icon.png, and the app and notification icons in public/icons from src/app/icon.svg.
// Usage: node scripts/make-icons.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const app = new URL("../src/app/", import.meta.url);
const svg = readFileSync(new URL("icon.svg", app), "utf8");
const png = (source, size) => sharp(Buffer.from(source), { density: 1200 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((size) => png(svg, size)));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((size, i) => {
  const at = 6 + 16 * i;
  header.writeUInt8(size, at);
  header.writeUInt8(size, at + 1);
  header.writeUInt16LE(1, at + 4); // color planes
  header.writeUInt16LE(32, at + 6); // bits per pixel
  header.writeUInt32LE(images[i].length, at + 8);
  header.writeUInt32LE(offset, at + 12);
  offset += images[i].length;
});
writeFileSync(new URL("favicon.ico", app), Buffer.concat([header, ...images]));

// Phones round the corners themselves, so this one is a full square with the mark a little smaller.
const inner = svg.replace(/^[\s\S]*?<rect[^>]*>/, "").replace("</svg>", "");
const square = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#1e2022"/><g transform="translate(20 20) scale(0.84) translate(-20.5 -20)">${inner}</g></svg>`;
writeFileSync(new URL("apple-icon.png", app), await png(square, 180));

// The app on a Home Screen, and Pip's notifications. "Maskable" is for phones that cut icons to their own shape: the mark
// stays inside the middle. The badge is the small one in Android's status bar, which uses only its outline.
const icons = new URL("../public/icons/", import.meta.url);
mkdirSync(icons, { recursive: true });
const maskable = square.replace("scale(0.84)", "scale(0.62)");
const badge = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="2 2 36 36">${inner.replace(/#[0-9a-f]{6}/g, "#fff")}</svg>`;
for (const [name, source, size] of [["pip-192", svg, 192], ["pip-512", svg, 512], ["pip-maskable-512", maskable, 512], ["badge-96", badge, 96]]) {
  writeFileSync(new URL(`${name}.png`, icons), await png(source, size));
}
