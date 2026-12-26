import { describe, expect, it } from "vitest";
import { currentStreak, longestStreak, streakStatus, streakWeek } from "../streak";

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

  it("resets after two missed days", () => {
    expect(currentStreak(["2026-10-17", "2026-10-18"], today)).toBe(0);
  });

  it("survives one missed day, which does not count as a day of study", () => {
    expect(currentStreak(["2026-10-18", "2026-10-20", "2026-10-21"], today)).toBe(3);
  });

  it("is still alive the day after a missed day", () => {
    expect(currentStreak(["2026-10-18", "2026-10-19"], today)).toBe(2);
  });

  it("allows one weather day in any seven days", () => {
    // missed the 14th, then the 20th: six days apart
    expect(currentStreak(["2026-10-13", "2026-10-15", "2026-10-16", "2026-10-17", "2026-10-18", "2026-10-19", "2026-10-21"], today)).toBe(1);
    // missed the 13th, then the 20th: a week apart
    expect(currentStreak(["2026-10-12", "2026-10-14", "2026-10-15", "2026-10-16", "2026-10-17", "2026-10-18", "2026-10-19", "2026-10-21"], today)).toBe(8);
  });

  it("does not hold a streak for a second missed day in the same week", () => {
    expect(currentStreak(["2026-10-15", "2026-10-17", "2026-10-18", "2026-10-19"], today)).toBe(0);
  });

  it("ignores days after today, as when a learner flies west", () => {
    expect(currentStreak(["2026-10-20", "2026-10-21", "2026-10-22"], today)).toBe(2);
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
    const days = ["2026-10-01", "2026-10-02", "2026-10-03", "2026-10-06", "2026-10-07"];
    expect(longestStreak(days)).toBe(3);
  });

  it("carries on over a weather day", () => {
    expect(longestStreak(["2026-10-01", "2026-10-02", "2026-10-04"])).toBe(3);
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

describe("streakWeek", () => {
  const states = (days) => streakWeek(days, today).map((d) => d.state);

  it("shows the last seven days, ending today", () => {
    const week = streakWeek(["2026-10-21"], today);
    expect(week.map((d) => d.day)).toEqual(["2026-10-15", "2026-10-16", "2026-10-17", "2026-10-18", "2026-10-19", "2026-10-20", "2026-10-21"]);
    expect(week.at(-1).state).toBe("done");
  });

  it("tells a weather day from a plain missed day", () => {
    expect(states(["2026-10-17", "2026-10-19", "2026-10-20"])).toEqual(["missed", "missed", "done", "weather", "done", "done", "today"]);
  });

  it("holds yesterday as a weather day while today can still save the streak", () => {
    expect(states(["2026-10-18", "2026-10-19"]).slice(-2)).toEqual(["weather", "today"]);
    expect(states(["2026-10-17", "2026-10-18"]).slice(-3)).toEqual(["missed", "missed", "today"]);
  });
});
