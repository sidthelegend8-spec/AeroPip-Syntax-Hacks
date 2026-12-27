import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PIECE, download, modelFetch, piecesOf, remove, stored } from "../../../../public/flare/download.js";

// A tiny made-up model, in pieces of 4 bytes, so every step can be followed.
const hash = (bytes) => createHash("sha256").update(bytes).digest("base64");
const bytes = (text) => new TextEncoder().encode(text);
const file = (path, text, piece = 4) => ({ path, size: text.length, pieces: Array.from({ length: Math.ceil(text.length / piece) }, (_, i) => hash(bytes(text.slice(i * piece, (i + 1) * piece)))) });
const CONTENT = { "config.json": "{}", "onnx/model.onnx": "abcdefghij" };
const model = { host: "https://models.example", repo: "org/name", revision: "r1", piece: 4, files: Object.entries(CONTENT).map(([path, text]) => file(path, text)) };

/** Just enough of the browser's Cache for these tests. */
function fakeCaches() {
  const boxes = new Map();
  const open = async (name) => {
    if (!boxes.has(name)) boxes.set(name, new Map());
    const box = boxes.get(name);
    return { match: async (key) => box.get(key)?.clone(), put: async (key, response) => void box.set(key, response), keys: async () => [...box.keys()] };
  };
  return { open, has: async (name) => boxes.has(name), delete: async (name) => boxes.delete(name), boxes };
}

/** A server that answers byte ranges, like Hugging Face. `spoil` can damage an answer. */
const server = (spoil = (body) => body) =>
  vi.fn(async (url, { headers }) => {
    const path = url.split("/resolve/r1/")[1];
    const [from, to] = headers.Range.match(/\d+/g).map(Number);
    return new Response(spoil(CONTENT[path].slice(from, to + 1), path, from), { status: 206 });
  });

let caches;
beforeEach(() => (caches = fakeCaches()));

describe("pieces", () => {
  it("splits a file into ranges that cover every byte once", () => {
    expect(piecesOf(model, model.files[1]).map(({ from, to }) => [from, to])).toEqual([[0, 3], [4, 7], [8, 9]]);
  });
  it("uses 16 MB pieces unless told otherwise", () => expect(PIECE).toBe(16 * 1024 * 1024));
});

describe("download", () => {
  it("asks only for the pinned version, without cookies or a referrer", async () => {
    const fetch = server();
    await download(model, { fetch, caches });
    expect(fetch).toHaveBeenCalledTimes(4);
    for (const [url, options] of fetch.mock.calls) {
      expect(url).toMatch(/^https:\/\/models\.example\/org\/name\/resolve\/r1\//);
      expect(options).toMatchObject({ credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store" });
    }
  });
  it("reports progress up to the full size", async () => {
    const seen = [];
    await download(model, { fetch: server(), caches, onProgress: (done, total) => seen.push([done, total]) });
    expect(seen.at(-1)).toEqual([12, 12]);
    expect(seen.map(([done]) => done)).toEqual([...seen.map(([done]) => done)].sort((a, b) => a - b));
  });
  it("carries on where it stopped", async () => {
    const broken = vi.fn(async (url, options) => (options.headers.Range === "bytes=8-9" ? Promise.reject(new TypeError("offline")) : server()(url, options)));
    await expect(download(model, { fetch: broken, caches })).rejects.toThrow("network");
    expect(await stored(model, { caches })).toBe(false);
    const again = server();
    await download(model, { fetch: again, caches });
    expect(again).toHaveBeenCalledTimes(1);
    expect(await stored(model, { caches })).toBe(true);
  });
  it.each([
    ["changed", (body, path, from) => (from === 4 ? "XXXX" : body)],
    ["cut short", (body, path, from) => (from === 4 ? "e" : body)],
    ["too long", (body, path, from) => (from === 4 ? "efghi" : body)],
  ])("refuses a piece that was %s, and keeps nothing of it", async (_, spoil) => {
    await expect(download(model, { fetch: server(spoil), caches })).rejects.toThrow("checksum");
    expect(await stored(model, { caches })).toBe(false);
    expect([...caches.boxes.get("flare-model").keys()].filter((k) => k.includes("model.onnx"))).toHaveLength(1);
  });
  it.each([200, 404, 429, 500])("refuses an answer with status %i", async (status) => {
    await expect(download(model, { fetch: async () => new Response("abcd", { status }), caches })).rejects.toThrow("network");
  });
  it("stops when told to", async () => {
    const stop = new AbortController();
    const fetch = vi.fn(async (...args) => {
      stop.abort();
      return server()(...args);
    });
    await expect(download(model, { fetch, caches, signal: stop.signal })).rejects.toThrow("stopped");
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  it("can be deleted", async () => {
    await download(model, { fetch: server(), caches });
    await remove({ caches });
    expect(await stored(model, { caches })).toBe(false);
    expect(caches.boxes.size).toBe(0); // nothing is left behind
  });
  it("says when the browser has no room", async () => {
    const full = { ...caches, open: async () => ({ match: async () => undefined, put: async () => Promise.reject(new DOMException("full", "QuotaExceededError")) }) };
    await expect(download(model, { fetch: server(), caches: full })).rejects.toThrow("space");
  });
});

describe("what the library may read", () => {
  it("hands over a downloaded file whole, with its size", async () => {
    await download(model, { fetch: server(), caches });
    const response = await modelFetch(model, { caches })("/flare/model/org/name/onnx/model.onnx");
    expect(response.headers.get("content-length")).toBe("10");
    expect(await response.text()).toBe("abcdefghij");
  });
  it.each(["/flare/model/org/name/other.json", "https://evil.example/onnx/model.onnx", "/flare/model/org/name/../../secret", "onnx/model.onnx"])("has nothing else to give: %s", async (url) => {
    await download(model, { fetch: server(), caches });
    expect((await modelFetch(model, { caches })(url)).status).toBe(404);
  });
});
