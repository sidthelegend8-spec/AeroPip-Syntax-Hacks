import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import sharp from "sharp";
import OpengraphImage from "@/app/opengraph-image";
import { OG_BASE, pageMetadata } from "@/lib/seo";
import { MARK } from "@/components/brand/mark";
import { LogoMark } from "@/components/brand/Logo";
import { renderToStaticMarkup } from "react-dom/server";

const file = (name) => new URL(`../../../app/${name}`, import.meta.url);
const CARD = [30, 32, 34];
const INK = [244, 242, 236];
const SIGN = [255, 203, 31];

/** How many pixels of a picture are close to a color. */
async function count(input, [r, g, b]) {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let n = 0;
  for (let i = 0; i < data.length; i += info.channels) {
    if (data[i + 3] > 200 && Math.abs(data[i] - r) + Math.abs(data[i + 1] - g) + Math.abs(data[i + 2] - b) < 40) n++;
  }
  return n;
}

/** The PNG pictures inside an .ico file, by size. */
function icoImages(buffer) {
  return Object.fromEntries(
    Array.from({ length: buffer.readUInt16LE(4) }, (_, i) => {
      const at = 6 + i * 16;
      const start = buffer.readUInt32LE(at + 12);
      return [buffer.readUInt8(at) || 256, buffer.subarray(start, start + buffer.readUInt32LE(at + 8))];
    }),
  );
}

describe("browser tab icon", () => {
  it("is not the icon that comes with Next.js", () => {
    const hash = createHash("sha256").update(readFileSync(file("favicon.ico"))).digest("hex");
    expect(hash).not.toBe("c28fdd2a4f31e2dc64f653962286da5c82a4cdfc518b242d32812c624e9a19a4");
  });

  it("shows the airplane and its trail on dark grey at every size, down to 16 pixels", async () => {
    const images = icoImages(readFileSync(file("favicon.ico")));
    expect(Object.keys(images).map(Number)).toEqual([16, 32, 48]);
    for (const [size, png] of Object.entries(images)) {
      const area = size * size;
      expect(await count(png, CARD)).toBeGreaterThan(area * 0.4);
      expect(await count(png, SIGN)).toBeGreaterThan(area * 0.05);
      expect(await count(png, INK)).toBeGreaterThan(area * 0.02);
    }
  });

  it("has a sharp version for modern browsers", () => {
    const svg = readFileSync(file("icon.svg"), "utf8");
    for (const color of ["#1e2022", "#f4f2ec", "#ffcb1f"]) expect(svg).toContain(color);
  });
});

describe("phone home screen icon", () => {
  it("is 180 pixels square and solid to the corners", async () => {
    expect(existsSync(file("apple-icon.png"))).toBe(true);
    const picture = sharp(readFileSync(file("apple-icon.png")));
    expect(await picture.metadata()).toMatchObject({ width: 180, height: 180 });
    const corner = await sharp(readFileSync(file("apple-icon.png"))).ensureAlpha().extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer();
    expect([...corner]).toEqual([...CARD, 255]);
  });
});

describe("link preview picture", () => {
  it("draws the same mark as the site logo", () => {
    const logo = renderToStaticMarkup(<LogoMark />);
    for (const path of Object.values(MARK)) expect(logo).toContain(path);
  });

  it("is 1200 by 630 with the airplane where the orange square was", async () => {
    const png = Buffer.from(await (await OpengraphImage()).arrayBuffer());
    expect(await sharp(png).metadata()).toMatchObject({ width: 1200, height: 630 });
    const corner = { left: 60, top: 60, width: 90, height: 90 };
    const logo = await sharp(png).extract(corner).png().toBuffer();
    const airplane = await count(logo, SIGN);
    expect(airplane).toBeGreaterThan(100); // the airplane is there
    expect(airplane).toBeLessThan(1500); // and it is not a filled square (56 x 56 was 3,136)
    expect(await count(logo, INK)).toBeGreaterThan(100);
  });

  it("has one address, used by every page", () => {
    const url = OG_BASE.images[0].url;
    expect(url).toMatch(/^\/opengraph-image\?v=\d+$/);
    expect(pageMetadata({ title: "t", description: "d", path: "/x" }).twitter.images).toEqual([url]);
  });
});
