import { createHash } from "node:crypto";
import { globSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PIECE } from "../../../../public/flare/download.js";
import { ENGINE_BYTES, MODELS, downloadBytes, megabytes } from "../model";

const FOLDER = "public/flare/engine/4.3.2/";
const FINGERPRINTS = {
  "ort-wasm-simd-threaded.asyncify.mjs": "0966b6105cd936744498aa60df7a22cbd47af3374dbc64a9ab561c08a71e3611",
  "ort-wasm-simd-threaded.asyncify.wasm": "49871f5a4409519797e127440868a6d1923339d9185907f301a5b2a1d90af082",
  "transformers.min.js": "8b5a3171f8876bab2b1820a7d65eb87628e3d30bb5ea85b9dd398e76eb34decb",
};

describe("the model's program", () => {
  it.each(Object.entries(FINGERPRINTS))("%s is exactly the published file", (name, hash) => {
    expect(createHash("sha256").update(readFileSync(FOLDER + name)).digest("hex")).toBe(hash);
  });
  it("has no other code beside it", () => {
    const code = globSync(`${FOLDER}**`).filter((f) => statSync(f).isFile()).map((f) => f.replaceAll("\\", "/").replace(FOLDER, ""));
    expect(code.filter((f) => !f.startsWith("LICENSE")).sort()).toEqual(Object.keys(FINGERPRINTS).sort());
  });
  it("has the size we tell learners", () => expect(Object.keys(FINGERPRINTS).reduce((sum, name) => sum + statSync(FOLDER + name).size, 0)).toBe(ENGINE_BYTES));
  it("is the version the worker loads, with nothing from another website", () => {
    const worker = readFileSync("public/flare/worker.js", "utf8");
    expect([...worker.matchAll(/engine\/([\d.]+)\//g)].every(([, version]) => version === "4.3.2")).toBe(true);
    for (const setting of ["allowRemoteModels = false", "useBrowserCache = false", "useWasmCache = false", "env.fetch = modelFetch", "wasmPaths = {"]) expect(worker).toContain(setting);
    expect(worker).not.toMatch(/https?:/);
  });
});

describe.each(Object.entries(MODELS))("the model for %s", (_, model) => {
  it("is pinned to one version of one model on Hugging Face", () => {
    expect(model.host).toBe("https://huggingface.co");
    expect(model.revision).toMatch(/^[0-9a-f]{40}$/);
  });
  it("has a fingerprint for every piece of every file", () => {
    for (const file of model.files) {
      expect(file.pieces).toHaveLength(Math.ceil(file.size / PIECE));
      for (const hash of file.pieces) expect(Buffer.from(hash, "base64")).toHaveLength(32);
    }
  });
});

it("tells learners the full download size", () => {
  expect(megabytes(downloadBytes("webgpu"))).toBe("302 MB");
  expect(megabytes(downloadBytes("wasm"))).toBe("394 MB");
});
