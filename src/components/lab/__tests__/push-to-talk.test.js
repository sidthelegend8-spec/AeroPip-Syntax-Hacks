import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import PrivacyPage from "@/app/(site)/privacy/page";
import nextConfig from "../../../../next.config.mjs";
import { PushToTalk, releaseMeans } from "../PushToTalk";

const player = { playing: null, play() {}, stop() {} };
const source = readFileSync(fileURLToPath(new URL("../PushToTalk.js", import.meta.url)), "utf8");

describe("PushToTalk", () => {
  it("is clearly optional and says the recording stays on the page", () => {
    const html = renderToStaticMarkup(<PushToTalk example="/radio/x.mp3" player={player} />);
    expect(html).toContain("Say it out loud");
    expect(html).toContain("optional");
    expect(html).toMatch(/never leaves this page/);
    expect(html).toContain("Hold to talk");
  });

  it("treats a long press as hold to talk, and a quick tap as tap to start, tap to stop", () => {
    expect(releaseMeans(1200)).toBe("stop");
    expect(releaseMeans(120)).toBe("keep-recording");
  });

  it("has no way to send or store a recording", () => {
    expect(source).not.toMatch(/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|localStorage|sessionStorage|indexedDB|FormData|SpeechRecognition/);
  });
});

describe("microphone permission", () => {
  it("is allowed for PilotPip's own pages only, with camera, location and payment still off", async () => {
    const [{ source: path, headers }] = await nextConfig.headers();
    expect(path).toBe("/:path*");
    expect(headers.find((h) => h.key === "Permissions-Policy").value).toBe("camera=(), microphone=(self), geolocation=(), payment=()");
  });

  it("is explained in the Privacy Policy", () => {
    const html = renderToStaticMarkup(<PrivacyPage />);
    expect(html).toMatch(/Microphone, in the Radio practice lab/);
    expect(html).toMatch(/never sent to us/);
  });
});
