import { describe, expect, it } from "vitest";
import { callText, checkCall, modelText } from "../check";

const TAXI = {
  phrases: [
    { id: "roger", text: "Roger" },
    { id: "hs13", text: "hold short of Runway one three" },
    { id: "cs", text: "Skyhawk Four Two Bravo" },
    { id: "x13", text: "crossing Runway one three" },
    { id: "rwy4", text: "Runway four" },
    { id: "alpha", text: "via Alpha" },
  ],
  needs: [
    { key: "runway", any: ["rwy4"], ok: "Runway read back.", missing: "Say the runway.", reply: "ask-runway" },
    { key: "hold", any: ["hs13"], ok: "Hold short read back.", missing: "Say the hold short.", reply: "ask-hold" },
    { key: "callsign", any: ["cs"], ok: "Call sign included.", missing: "Say your call sign.", reply: "ask-callsign" },
  ],
  helps: [{ any: ["alpha"], ok: "The route is fine to include." }],
  wrong: [{ id: "x13", why: "You were told to hold short.", covers: "hold", reply: "negative" }],
  extras: [{ id: "roger", why: "Roger never replaces a readback." }],
  model: ["rwy4", "alpha", "hs13", "cs"],
  success: "correct",
};
const texts = (r, kind) => r.marks.filter((m) => m.kind === kind).map((m) => m.text);

describe("checkCall", () => {
  it("passes a complete readback and plays the success line", () => {
    const r = checkCall(TAXI, ["rwy4", "hs13", "cs"]);
    expect(r.passed).toBe(true);
    expect(r.reply).toBe("correct");
    expect(texts(r, "fix")).toEqual([]);
  });

  it("accepts any order, because real pilots vary it", () => {
    expect(checkCall(TAXI, ["cs", "hs13", "alpha", "rwy4"]).passed).toBe(true);
  });

  it("fails a missing hold short, and the controller asks for it", () => {
    const r = checkCall(TAXI, ["rwy4", "cs"]);
    expect(r.passed).toBe(false);
    expect(texts(r, "fix")).toEqual(["Say the hold short."]);
    expect(r.reply).toBe("ask-hold");
  });

  it("fails a wrong phrase even when everything needed is there", () => {
    const r = checkCall(TAXI, ["rwy4", "hs13", "x13", "cs"]);
    expect(r.passed).toBe(false);
    expect(r.reply).toBe("negative");
  });

  it("does not report the same slip twice when a wrong phrase stands in for a needed one", () => {
    const r = checkCall(TAXI, ["rwy4", "x13", "cs"]);
    expect(r.passed).toBe(false);
    expect(texts(r, "fix")).toEqual(["You were told to hold short."]);
  });

  it("treats Roger as a tip, not a fault, when the readback is complete", () => {
    const r = checkCall(TAXI, ["roger", "rwy4", "hs13", "cs"]);
    expect(r.passed).toBe(true);
    expect(texts(r, "tip")).toEqual(["Roger never replaces a readback."]);
  });

  it("never passes Roger alone", () => {
    expect(checkCall(TAXI, ["roger", "cs"]).passed).toBe(false);
  });

  it("suggests a helpful part without failing the call", () => {
    const first = { ...TAXI, helps: [{ any: ["alpha"], ok: "Good.", missing: "Adding the route helps." }] };
    const r = checkCall(first, ["rwy4", "hs13", "cs"]);
    expect(r.passed).toBe(true);
    expect(texts(r, "tip")).toEqual(["Adding the route helps."]);
  });

  it("drops the tip for a helpful part when a wrong phrase already covers it", () => {
    const letter = {
      ...TAXI,
      helps: [{ key: "route", any: ["alpha"], ok: "Good.", missing: "Adding the route helps." }],
      wrong: [{ id: "x13", why: "Wrong route.", covers: "route" }],
    };
    const r = checkCall(letter, ["rwy4", "hs13", "cs", "x13"]);
    expect(texts(r, "fix")).toEqual(["Wrong route."]);
    expect(texts(r, "tip")).toEqual([]);
  });

  it("wants the opening phrase first when the order changes the meaning", () => {
    const opens = { ...TAXI, opens: { id: "cs", why: "Start with it." } };
    expect(checkCall(opens, ["cs", "rwy4", "hs13"]).passed).toBe(true);
    const r = checkCall(opens, ["rwy4", "cs", "hs13"]);
    expect(r.passed).toBe(false);
    expect(texts(r, "fix")).toEqual(["Start with it."]);
    expect(r.reply).toBe(null);
  });

  it("wants the closing phrase last at an airport with no tower", () => {
    const closes = { ...TAXI, closes: { id: "cs", why: "End with it." } };
    expect(checkCall(closes, ["rwy4", "hs13", "cs"]).passed).toBe(true);
    expect(texts(checkCall(closes, ["cs", "rwy4", "hs13"]), "fix")).toEqual(["End with it."]);
  });

  it("explains the silence when no line answers a failed call", () => {
    const quiet = { ...TAXI, needs: TAXI.needs.map((n) => ({ ...n, reply: undefined })), failNote: "No one answers." };
    const r = checkCall(quiet, ["cs"]);
    expect(r.reply).toBe(null);
    expect(r.note).toBe("No one answers.");
  });
});

describe("callText", () => {
  it("joins phrases into one spoken sentence", () => {
    expect(callText(TAXI, ["hs13", "cs"])).toBe("Hold short of Runway one three, Skyhawk Four Two Bravo.");
    expect(modelText(TAXI)).toBe("Runway four, via Alpha, hold short of Runway one three, Skyhawk Four Two Bravo.");
  });

  it("describes staying silent instead of quoting it", () => {
    const silent = { phrases: [{ id: "wait", text: "Stay silent", silent: true }], model: ["wait"] };
    expect(modelText(silent)).toBe("No call. Stay silent and keep listening.");
  });
});
