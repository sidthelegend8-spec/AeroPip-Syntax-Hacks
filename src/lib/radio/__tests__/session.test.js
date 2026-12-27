import { describe, expect, it } from "vitest";
import { missionStep, startMission, triesLabel } from "../session";

const ex = (id) => ({
  id,
  phrases: [{ id: "a", text: "A" }, { id: "b", text: "B" }, { id: "wait", text: "Stay silent", silent: true }],
  needs: [{ key: "a", any: ["a"], ok: "ok", missing: "need A" }],
  helps: [],
  wrong: [],
  extras: [{ id: "b", why: "not needed" }, { id: "wait", why: "speak up" }],
  model: ["a"],
  success: null,
});
const mission = { id: "m", exchanges: [ex("one"), ex("two")] };
const run = (...actions) => actions.reduce((s, a) => missionStep(mission, s, a), startMission());
const tap = (id) => ({ type: "tap", id });

describe("missionStep", () => {
  it("adds a phrase on the first tap and takes it out on the second", () => {
    expect(run(tap("a"), tap("b")).sent).toEqual(["a", "b"]);
    expect(run(tap("a"), tap("b"), tap("a")).sent).toEqual(["b"]);
  });

  it("puts in a whole spoken call at once, in place of what was there", () => {
    expect(run(tap("b"), { type: "say", ids: ["a"] }).sent).toEqual(["a"]);
    const passed = run({ type: "say", ids: ["a"] }, { type: "transmit" });
    expect(missionStep(mission, passed, { type: "say", ids: ["b"] })).toBe(passed);
  });

  it("makes staying silent and talking exclude each other", () => {
    expect(run(tap("a"), tap("wait")).sent).toEqual(["wait"]);
    expect(run(tap("wait"), tap("a")).sent).toEqual(["a"]);
  });

  it("ignores an empty transmission", () => {
    expect(run({ type: "transmit" })).toEqual(startMission());
  });

  it("counts tries and keeps the last marks while the learner edits", () => {
    const s = run(tap("b"), { type: "transmit" }, tap("a"));
    expect(s.tries).toBe(1);
    expect(s.result.passed).toBe(false);
  });

  it("takes a try back when the app misheard it", () => {
    const s = run(tap("b"), { type: "transmit" }, { type: "undo" });
    expect(s).toMatchObject({ tries: 0, sent: [], result: null });
    expect(run({ type: "undo" })).toEqual(startMission());
    expect(run(tap("a"), { type: "transmit" }, { type: "undo" }).result.passed).toBe(true);
  });

  it("will not move on until the call passes or the answer was shown", () => {
    expect(run(tap("b"), { type: "transmit" }, { type: "next" }).index).toBe(0);
    expect(run(tap("a"), { type: "transmit" }, { type: "next" }).index).toBe(1);
    expect(run(tap("b"), { type: "transmit" }, { type: "show" }, { type: "next" }).index).toBe(1);
  });

  it("locks the call once it has passed", () => {
    expect(run(tap("a"), { type: "transmit" }, tap("b")).sent).toEqual(["a"]);
  });

  it("ends with a log of every call, and restart clears it", () => {
    const pass = [tap("a"), { type: "transmit" }, { type: "next" }];
    const done = run(tap("b"), { type: "transmit" }, ...pass, ...pass);
    expect(done.done).toBe(true);
    expect(done.log).toEqual([{ id: "one", tries: 2, shown: false }, { id: "two", tries: 1, shown: false }]);
    expect(missionStep(mission, done, { type: "restart" })).toEqual(startMission());
  });
});

describe("triesLabel", () => {
  it("reads plainly", () => {
    expect(triesLabel({ tries: 1, shown: false })).toBe("First try");
    expect(triesLabel({ tries: 3, shown: false })).toBe("3 tries");
    expect(triesLabel({ tries: 2, shown: true })).toBe("Answer shown");
  });
});
