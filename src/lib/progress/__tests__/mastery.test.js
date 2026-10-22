import { describe, expect, it } from "vitest";
import { conceptStats, subjectMastery } from "../mastery";

const a = (correct, day = "2026-10-01") => ({ correct, day });

describe("conceptStats", () => {
  it("is new with no answers", () => {
    expect(conceptStats([], "2026-10-21")).toMatchObject({ level: "new", attempts: 0, score: 0 });
  });

  it("is learning below 60%", () => {
    expect(conceptStats([a(false), a(true), a(false)], "2026-10-21").level).toBe("learning");
  });

  it("is practicing at 60% or more", () => {
    expect(conceptStats([a(true), a(false), a(true)], "2026-10-21").level).toBe("practicing");
  });

  it("needs at least three answers to be mastered", () => {
    expect(conceptStats([a(true), a(true)], "2026-10-21").level).toBe("practicing");
    expect(conceptStats([a(true), a(true), a(true)], "2026-10-21").level).toBe("mastered");
  });

  it("needs the latest answer to be correct to be mastered", () => {
    const answers = [a(true), a(true), a(true), a(true), a(false)];
    const stats = conceptStats(answers, "2026-10-21");
    expect(stats.score).toBe(0.8);
    expect(stats.level).toBe("practicing");
  });

  it("only looks at the five most recent answers", () => {
    const answers = [a(false), a(false), a(false), a(true), a(true), a(true), a(true), a(true)];
    expect(conceptStats(answers, "2026-10-21")).toMatchObject({ level: "mastered", score: 1, attempts: 8 });
  });

  it("marks mastered concepts as due for a refresher after 21 days", () => {
    const answers = [a(true, "2026-09-28"), a(true, "2026-09-29"), a(true, "2026-09-30")];
    expect(conceptStats(answers, "2026-10-20").refreshDue).toBe(false);
    expect(conceptStats(answers, "2026-10-21").refreshDue).toBe(true);
  });
});

describe("subjectMastery", () => {
  it("reports the share of concepts mastered", () => {
    const stats = {
      a: { level: "mastered", score: 1 },
      b: { level: "practicing", score: 0.6 },
      c: { level: "mastered", score: 0.8 },
    };
    expect(subjectMastery(["a", "b", "c", "d"], stats)).toEqual({ mastered: 2, total: 4, percent: 50 });
  });

  it("handles an empty concept list", () => {
    expect(subjectMastery([], {})).toEqual({ mastered: 0, total: 0, percent: 0 });
  });
});
