import { describe, expect, it } from "vitest";
import { CATALOG } from "@/content/catalog";
import { debrief } from "../debrief";
import { EMPTY } from "../logbook";

const call = (fields) => ({ mission: "taxi", call: "taxi", right: true, good: ["runway", "callsign"], missed: [], how: "tap", at: 1, ...fields });
const missedHold = call({ call: "hold-short", right: false, good: ["runway", "callsign"], missed: ["hold"] });
const answer = (right, topics = ["density-altitude"]) => ({ question: "q", lesson: "density-altitude", topics, right, at: 1 });
const from = (book) => debrief({ ...EMPTY, ...book }, CATALOG);

describe("the debrief", () => {
  it("has nothing to say about a flight that hasn't happened, but knows where it starts", () => {
    const d = from({});
    expect(d).toMatchObject({ flown: false, calls: { tried: 0, right: 0, spoken: 0 }, answers: { tried: 0, right: 0 }, work: [], strong: [] });
    expect(d.steps[0].href).toBe("/load");
  });

  it("counts calls and answers", () => {
    const d = from({ calls: [call({ how: "voice" }), missedHold], answers: [answer(true), answer(false)] });
    expect(d).toMatchObject({ flown: true, calls: { tried: 2, right: 1, spoken: 1 }, answers: { tried: 2, right: 1 } });
  });

  it("names what was missed, with the numbers behind it", () => {
    const [item] = from({ calls: [call(), missedHold] }).work;
    expect(item).toMatchObject({ kind: "radio", id: "hold", label: "reading back hold short", missed: 1, of: 1 });
  });

  it("looks at the last five tries, and lets go of a thing done right twice in a row", () => {
    const right = call({ call: "hold-short", good: ["hold"] });
    expect(from({ calls: [missedHold, right] }).work.map((w) => w.id)).toEqual(["hold"]);
    expect(from({ calls: [missedHold, right, right] }).work).toEqual([]);
    const often = from({ calls: Array.from({ length: 9 }, () => missedHold) }).work[0];
    expect(often).toMatchObject({ missed: 5, of: 5 });
  });

  it("puts the most missed first, from the radio and from the lessons alike", () => {
    const d = from({ calls: [missedHold, missedHold, call({ good: ["hold"] })], answers: [answer(false), answer(false)] });
    expect(d.work.map((w) => w.id)).toEqual(["density-altitude", "hold"]);
  });

  it("calls something strong after three tries without a miss", () => {
    expect(from({ calls: [call(), call()] }).strong).toEqual([]);
    expect(from({ calls: [call(), call(), call()] }).strong.map((s) => s.id).sort()).toEqual(["callsign", "runway"]);
  });

  it("sends you to the mission where that call comes up, and to the lesson behind a missed question", () => {
    const { steps } = from({ calls: [missedHold, missedHold], answers: [answer(false)] });
    expect(steps[0]).toMatchObject({ href: "/radio/taxi", title: "Taxi and hold short" });
    expect(steps[0].why).toMatch(/reading back hold short/i);
    expect(steps[1]).toMatchObject({ href: "/lessons/density-altitude" });
    expect(new Set(steps.map((s) => s.href)).size).toBe(steps.length);
  });

  it("goes on with what is unfinished", () => {
    const trips = Object.fromEntries(CATALOG.trips.map((t) => [t.id, 1]));
    expect(from({ trips }).steps[0].href).toBe("/radio/first-call");
    const missions = Object.fromEntries(CATALOG.missions.map((m) => [m.id, 1]));
    expect(from({ trips, missions }).steps[0].href).toBe(`/lessons/${CATALOG.lessons[0].id}`);
    const lessons = Object.fromEntries(CATALOG.lessons.map((l) => [l.id, 1]));
    expect(from({ trips, missions, lessons }).steps).toEqual([]);
  });

  it("skips names it doesn't know, for example from an older version", () => {
    expect(() => from({ calls: [call({ mission: "gone", missed: ["gone"], good: [] })], answers: [answer(false, ["gone"])] })).not.toThrow();
    expect(from({ answers: [answer(false, ["gone"])] }).work).toEqual([]);
  });
});
