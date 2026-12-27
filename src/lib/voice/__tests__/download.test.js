import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PIECE, download, modelFetch, piecesOf } from "../../../../public/voice/download.js";

// A tiny made-up model, in pieces of 4 bytes, so every step can be followed.
const hash = (bytes) => createHash("sha256").update(bytes).digest("base64");
const bytes = (text) => new TextEncoder().encode(text);
const file = (path, text, piece = 4) => ({ path, size: text.length, pieces: Array.from({ length: Math.ceil(text.length / piece) }, (_, i) => hash(bytes(text.slice(i * piece, (i + 1) * piece)))) });
const CONTENT = { "config.json": "{}", "onnx/model.onnx": "abcdefghij" };
const model = { host: "/voice/model/r1", box: "a-box", repo: "org/name", revision: "r1", piece: 4, files: Object.entries(CONTENT).map(([path, text]) => file(path, text)) };

/** Just enough of the browser's Cache for these tests. */
function fakeCaches() {
  const boxes = new Map();
  const open = async (name) => {
    if (!boxes.has(name)) boxes.set(name, new Map());
    const box = boxes.get(name);
    return { match: async (key) => box.get(key)?.clone(), put: async (key, response) => void box.set(key, response) };
  };
  return { open, boxes };
}

/** Our own site, which has a file for every piece. `spoil` can damage an answer. */
const server = (spoil = (body) => body) =>
  vi.fn(async (url) => {
    const [, path, i] = url.match(/^\/voice\/model\/r1\/(.+)\.(\d+)$/);
    const from = Number(i) * 4;
    return new Response(spoil(CONTENT[path].slice(from, from + 4), path, from), { status: 200 });
  });

/** What a worker starts with: a copy of the file that remembers nothing. */
const freshCopy = () => (vi.resetModules(), import("../../../../public/voice/download.js"));

let caches;
beforeEach(() => (caches = fakeCaches()));
const kept = () => caches.boxes.get("a-box").size; // of the 4 pieces

describe("pieces", () => {
  it("splits a file into ranges that cover every byte once", () => {
    expect(piecesOf(model, model.files[1]).map(({ from, to }) => [from, to])).toEqual([[0, 3], [4, 7], [8, 9]]);
  });
  it("uses 16 MB pieces unless told otherwise", () => expect(PIECE).toBe(16 * 1024 * 1024));
});

describe("download", () => {
  it("asks only our own site, only for the pinned version, and without cookies", async () => {
    const fetch = server();
    await download(model, { fetch, caches });
    expect(fetch).toHaveBeenCalledTimes(4);
    for (const [url, options] of fetch.mock.calls) {
      expect(url).toMatch(/^\/voice\/model\/r1\//);
      expect(options).toEqual({ credentials: "omit", cache: "no-store" });
    }
  });
  it("reports progress up to the full size", async () => {
    const seen = [];
    await download(model, { fetch: server(), caches, onProgress: (done, total) => seen.push([done, total]) });
    expect(seen.at(-1)).toEqual([12, 12]);
    expect(seen.map(([done]) => done)).toEqual([...seen.map(([done]) => done)].sort((a, b) => a - b));
  });
  it("carries on where it stopped", async () => {
    const broken = vi.fn(async (url, options) => (url.endsWith("model.onnx.2") ? Promise.reject(new TypeError("offline")) : server()(url, options)));
    await expect(download(model, { fetch: broken, caches })).rejects.toThrow("network");
    expect(kept()).toBeLessThan(4);
    const again = server();
    await download(model, { fetch: again, caches });
    expect(again).toHaveBeenCalledTimes(1);
    expect(kept()).toBe(4);
  });
  it.each([
    ["changed", (body, path, from) => (from === 4 ? "XXXX" : body)],
    ["cut short", (body, path, from) => (from === 4 ? "e" : body)],
    ["too long", (body, path, from) => (from === 4 ? "efghi" : body)],
  ])("refuses a piece that was %s, and keeps nothing of it", async (_, spoil) => {
    await expect(download(model, { fetch: server(spoil), caches })).rejects.toThrow("checksum");
    expect(kept()).toBeLessThan(4);
    expect([...caches.boxes.get("a-box").keys()].filter((k) => k.includes("model.onnx"))).toHaveLength(1);
  });
  it.each([206, 404, 429, 500])("refuses an answer with status %i", async (status) => {
    await expect(download(model, { fetch: async () => new Response("abcd", { status }), caches })).rejects.toThrow("network");
  });
  it.each([
    ["has no room", async () => ({ match: async () => undefined, put: async () => Promise.reject(new DOMException("full", "QuotaExceededError")) })],
    ["may not store anything, as in some private windows", async () => Promise.reject(new DOMException("no", "SecurityError"))],
  ])("works from memory when the browser %s", async (_, open) => {
    const { download, modelFetch } = await freshCopy();
    const strict = { ...caches, open };
    const fetch = server();
    await download(model, { fetch, caches: strict });
    const read = async (path) => (await modelFetch(model, { caches: strict })(`/voice/local/org/name/${path}`)).text();
    expect(await read("onnx/model.onnx")).toBe("abcdefghij");
    expect(await read("onnx/model.onnx")).toBe("abcdefghij"); // and a second time
    await download(model, { fetch, caches: strict });
    expect(fetch).toHaveBeenCalledTimes(4); // nothing is fetched twice
  });
  it("still refuses a damaged piece there", async () => {
    const { download } = await freshCopy();
    const strict = { ...caches, open: async () => Promise.reject(new DOMException("no", "SecurityError")) };
    await expect(download(model, { fetch: server((body, path, from) => (from === 4 ? "XXXX" : body)), caches: strict })).rejects.toThrow("checksum");
  });
});

describe("what the library may read", () => {
  it("hands over a downloaded file whole, with its size", async () => {
    await download(model, { fetch: server(), caches });
    const response = await modelFetch(model, { caches })("/voice/local/org/name/onnx/model.onnx");
    expect(response.headers.get("content-length")).toBe("10");
    expect(await response.text()).toBe("abcdefghij");
  });
  it.each(["/voice/local/org/name/other.json", "https://evil.example/onnx/model.onnx", "/voice/local/org/name/../../secret", "onnx/model.onnx"])("has nothing else to give: %s", async (url) => {
    await download(model, { fetch: server(), caches });
    expect((await modelFetch(model, { caches })(url)).status).toBe(404);
  });
});
