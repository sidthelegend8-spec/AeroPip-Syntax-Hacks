import { describe, expect, it } from "vitest";
import { currentStreak, longestStreak, streakStatus } from "../streak";

const today = "2026-10-21";

describe("currentStreak", () => {
  it("is zero with no activity", () => {
    expect(currentStreak([], today)).toBe(0);
  });

  it("counts today", () => {
    expect(currentStreak(["2026-10-21"], today)).toBe(1);
  });

  it("stays alive when the last activity was yesterday", () => {
    expect(currentStreak(["2026-10-19", "2026-10-20"], today)).toBe(2);
  });

  it("resets after a missed day", () => {
    expect(currentStreak(["2026-10-18", "2026-10-19"], today)).toBe(0);
  });

  it("ignores duplicates and order", () => {
    expect(currentStreak(["2026-10-21", "2026-10-19", "2026-10-20", "2026-10-21"], today)).toBe(3);
  });

  it("crosses month and year boundaries", () => {
    expect(currentStreak(["2026-12-30", "2026-12-31", "2027-01-01"], "2027-01-01")).toBe(3);
    expect(currentStreak(["2026-09-30", "2026-10-01"], "2026-10-01")).toBe(2);
  });
});

describe("longestStreak", () => {
  it("finds the longest run", () => {
    const days = ["2026-10-01", "2026-10-02", "2026-10-03", "2026-10-05", "2026-10-06"];
    expect(longestStreak(days)).toBe(3);
  });

  it("is zero for no activity and one for a single day", () => {
    expect(longestStreak([])).toBe(0);
    expect(longestStreak(["2026-10-05"])).toBe(1);
  });
});

describe("streakStatus", () => {
  it("flags a streak at risk when today has no activity yet", () => {
    expect(streakStatus(["2026-10-20"], today)).toEqual({ current: 1, longest: 1, activeToday: false, atRisk: true });
  });

  it("is not at risk once today is done", () => {
    expect(streakStatus(["2026-10-20", "2026-10-21"], today)).toEqual({
      current: 2,
      longest: 2,
      activeToday: true,
      atRisk: false,
    });
  });
});
