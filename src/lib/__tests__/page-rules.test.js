import { globSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { z } from "@/lib/zod";
import nextConfig from "../../../next.config.mjs";

// The rules sent with every page. They are a second lock: if a foreign script ever got into a page, the browser would
// still refuse to load more of it, or to send what it finds anywhere else.
describe("what a page may load and talk to", async () => {
  const [{ source, headers }] = await nextConfig.headers();
  const policy = headers.find((h) => h.key === "Content-Security-Policy").value;
  const rules = Object.fromEntries(policy.split("; ").map((rule) => [rule.split(" ")[0], rule.split(" ").slice(1)]));

  it("covers every page", () => expect(source).toBe("/:path*"));

  it("lets nothing come from or go to another website, except Google's profile pictures", () => {
    expect(rules["default-src"]).toEqual(["'self'"]);
    expect(rules["connect-src"]).toEqual(["'self'"]);
    expect(rules["img-src"]).toContain("https://*.googleusercontent.com");
    expect(policy.match(/https?:[^ ;]*/g)).toEqual(["https://*.googleusercontent.com"]);
    expect(policy).not.toMatch(/ (\*|https:|http:)( |;|$)/);
  });

  it("allows no plugins, no frames around our pages, and no change of where links and forms lead", () => {
    expect(rules).toMatchObject({ "object-src": ["'none'"], "frame-ancestors": ["'none'"], "base-uri": ["'self'"], "form-action": ["'self'"] });
  });

  it("never lets text run as code on the live site", () => {
    expect(rules["script-src"]).toEqual(["'self'", "'unsafe-inline'"]); // Next.js puts small scripts in finished pages
  });

  it("needs no exception for zod, which would otherwise try to run text as code on every page", () => {
    expect(z.config().jitless).toBe(true);
    const direct = globSync("src/**/*.js").filter((file) => !file.includes("__tests__") && /from "zod/.test(readFileSync(file, "utf8")));
    expect(direct.map((file) => file.replaceAll("\\", "/"))).toEqual(["src/lib/zod.js"]);
  });

  it("still plays recordings made in the Radio practice lab", () => expect(rules["media-src"]).toEqual(["'self'", "blob:"]));
});

// Flare's worker is the one file with other rules, because its model comes from Hugging Face.
describe("what Flare's worker may load and talk to", async () => {
  const all = await nextConfig.headers();
  const others = all.filter(({ headers }) => headers.some((h) => h.key === "Content-Security-Policy")).slice(1);
  const value = (key) => others[0].headers.find((h) => h.key === key).value;
  const rules = Object.fromEntries(value("Content-Security-Policy").split("; ").map((rule) => [rule.split(" ")[0], rule.split(" ").slice(1)]));

  it("is the only exception, and covers that one file", () => expect(others.map((entry) => entry.source)).toEqual(["/flare/worker.js"]));
  it("reaches our own site and Hugging Face, nothing else", () => {
    expect(rules["connect-src"]).toEqual(["'self'", "https://huggingface.co", "https://*.hf.co"]);
    expect(rules["default-src"]).toEqual(["'none'"]);
  });
  it("runs only our own code, and never text as code", () => expect(rules["script-src"]).toEqual(["'self'", "'wasm-unsafe-eval'"]));
  it("doesn't tell Hugging Face which page asked", () => expect(value("Referrer-Policy")).toBe("no-referrer"));
});
