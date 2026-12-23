import { existsSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { callText, checkCall, modelText } from "@/lib/radio/check";
import { SCENES } from "@/lib/radio/scenes";
import { LINES, MISSIONS } from "..";
import { linesSchema, missionSchema } from "../schema";

const exchanges = MISSIONS.flatMap((m) => m.exchanges.map((e) => ({ ...e, where: `${m.id} / ${e.id}` })));
const each = (name, fn) => it.each(exchanges.map((e) => [e.where, e]))(`%s ${name}`, (_, e) => fn(e));
const repliesOf = (e) => [e.success, ...e.needs.map((n) => n.reply), ...e.wrong.map((w) => w.reply)].filter(Boolean);

describe("radio missions", () => {
  it("has the six missions from the design, in order", () => {
    expect(MISSIONS.map((m) => m.id)).toEqual(["first-call", "taxi", "takeoff", "landing", "no-tower", "goes-wrong"]);
    expect(new Set(MISSIONS.map((m) => m.id)).size).toBe(6);
  });

  it.each(MISSIONS.map((m) => [m.id, m]))("%s matches the schema and has four or five calls", (_, m) => {
    const result = missionSchema.safeParse(m);
    expect(result.error?.issues ?? []).toEqual([]);
    expect(m.exchanges.length).toBeGreaterThanOrEqual(4);
    expect(m.exchanges.length).toBeLessThanOrEqual(5);
    expect(new Set(m.exchanges.map((e) => e.id)).size).toBe(m.exchanges.length);
  });

  each("gives every phrase exactly one job", (e) => {
    const jobs = [...e.needs, ...e.helps].flatMap((n) => n.any).concat(e.wrong.map((w) => w.id), e.extras.map((x) => x.id));
    expect([...jobs].sort()).toEqual(e.phrases.map((p) => p.id).sort());
    const needed = e.needs.flatMap((n) => n.any);
    for (const edge of [e.opens, e.closes].filter(Boolean)) expect(needed).toContain(edge.id);
    const keys = [...e.needs, ...e.helps].map((n) => n.key).filter(Boolean);
    for (const w of e.wrong.filter((x) => x.covers)) expect(keys).toContain(w.covers);
  });

  each("passes its own model call with nothing left to add", (e) => {
    const r = checkCall(e, e.model);
    expect(r.passed).toBe(true);
    expect(r.marks.every((m) => m.kind === "ok")).toBe(true);
    expect(r.reply || r.note).toBeTruthy();
  });

  each("does not offer the phrases in the order of the answer", (e) => {
    if (e.model.length < 3) return;
    const offered = e.phrases.map((p) => p.id).filter((id) => e.model.includes(id));
    expect(offered).not.toEqual(e.model);
  });

  each("fails when any needed part is left out, and says something back", (e) => {
    for (const need of e.needs) {
      const r = checkCall(e, e.model.filter((id) => !need.any.includes(id)));
      expect(r.passed).toBe(false);
      expect(r.marks).toContainEqual({ kind: "fix", text: need.missing });
      expect(r.reply || r.note).toBeTruthy();
    }
  });

  each("fails when any wrong phrase is added, and says something back", (e) => {
    for (const w of e.wrong) {
      const r = checkCall(e, [...e.model.filter((id) => id !== e.closes?.id), w.id, ...(e.closes ? [e.closes.id] : [])]);
      expect(r.passed).toBe(false);
      expect(r.reply || r.note).toBeTruthy();
    }
  });

  each("still passes with an unneeded phrase, as a tip", (e) => {
    for (const x of e.extras) {
      const ids = [...e.model];
      ids.splice(1, 0, x.id);
      const r = checkCall(e, ids);
      expect(r.passed).toBe(true);
      expect(r.marks.some((m) => m.kind === "tip")).toBe(true);
    }
  });

  each("uses a scene that exists and lines that exist", (e) => {
    expect(SCENES[e.scene]).toBeTruthy();
    for (const id of [...e.hear, ...repliesOf(e)]) expect(LINES[id], id).toBeTruthy();
  });

  it("has no line that is never heard", () => {
    const used = new Set(exchanges.flatMap((e) => [...e.hear, ...repliesOf(e)]));
    expect(Object.keys(LINES).filter((id) => !used.has(id))).toEqual([]);
    expect(linesSchema.safeParse(LINES).error?.issues ?? []).toEqual([]);
  });
});

describe("radio rules from the AIM", () => {
  const call = (missionId, exchangeId) => MISSIONS.find((m) => m.id === missionId).exchanges.find((e) => e.id === exchangeId);
  const FULL = "Skyhawk Eight Four Two Bravo";

  it("uses the full call sign on the first call to each station, and always with no tower", () => {
    const first = [["first-call", "hello"], ["first-call", "all-in-one"], ["takeoff", "ready"], ["landing", "inbound"], ["landing", "ground"]];
    const self = MISSIONS.find((m) => m.id === "no-tower").exchanges.map((e) => ["no-tower", e.id]);
    for (const [m, e] of [...first, ...self, ["goes-wrong", "go-around"]]) expect(modelText(call(m, e))).toContain(FULL);
  });

  it("asks for the hold instructions back when they are left out (AIM 4-3-18)", () => {
    const r = checkCall(call("taxi", "hold-short"), ["runway", "short"]);
    expect(LINES[r.reply].text).toBe("Skyhawk Four Two Bravo, read back hold instructions.");
  });

  it("never treats line up and wait as a takeoff clearance", () => {
    const r = checkCall(call("takeoff", "line-up"), ["runway", "takeoff", "short"]);
    expect(r.passed).toBe(false);
  });

  it("says the airport name at both ends of a call with no tower (AIM 4-1-9)", () => {
    for (const e of MISSIONS.find((m) => m.id === "no-tower").exchanges) {
      expect(modelText(e)).toMatch(/^Birch Point traffic, .*, Birch Point\.$/);
    }
  });

  it("makes staying silent the right answer to someone else's clearance", () => {
    const e = call("goes-wrong", "not-for-you");
    expect(checkCall(e, ["wait"]).passed).toBe(true);
    expect(checkCall(e, ["runway", "takeoff", "short"]).passed).toBe(false);
  });

  it("treats a missing ATIS letter as a tip, not a mistake (AIM 4-2-3)", () => {
    const e = call("first-call", "all-in-one");
    const r = checkCall(e, e.model.filter((id) => id !== "atis"));
    expect(r.passed).toBe(true);
    expect(r.marks.some((m) => m.kind === "tip")).toBe(true);
  });
});

describe("radio copy", () => {
  it("has no em dashes, and phrases short enough for a small phone", () => {
    expect(JSON.stringify([MISSIONS, LINES])).not.toMatch(/[\u2013\u2014]/);
    for (const e of exchanges) for (const p of e.phrases) expect(p.text.length, p.text).toBeLessThanOrEqual(56);
  });

  it("speaks numbers digit by digit, never as figures", () => {
    for (const { text } of Object.values(LINES)) expect(text).not.toMatch(/\d/);
    for (const e of exchanges) expect(callText(e, e.model)).not.toMatch(/\d/);
  });
});

describe("radio clips", () => {
  const folder = fileURLToPath(new URL("../../../../public/radio/", import.meta.url));
  const wanted = [...Object.keys(LINES), ...MISSIONS.flatMap((m) => m.exchanges.map((e) => `call-${m.id}-${e.id}`))].map((id) => `${id}.mp3`);

  it("has one for every line and every example call, and no leftovers", () => {
    expect(existsSync(folder)).toBe(true);
    expect(readdirSync(folder).sort()).toEqual([...wanted].sort());
  });

  it("keeps each one small enough for a phone connection", () => {
    for (const file of wanted) {
      const { size } = statSync(folder + file);
      expect(size, file).toBeGreaterThan(3_000);
      expect(size, file).toBeLessThan(200_000);
    }
  });
});
