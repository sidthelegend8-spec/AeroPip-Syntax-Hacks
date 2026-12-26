import { describe, expect, it } from "vitest";
import { pipMood } from "../mood";
import { moodWords } from "../mood-words";

const today = "2026-10-21";
const mood = (...days) => pipMood(days, today);

describe("pipMood", () => {
  it("has no mood before the first day of study", () => {
    expect(pipMood([], today)).toBeNull();
    expect(mood("2026-10-22")).toBeNull();
  });

  it("follows the days away", () => {
    expect(mood("2026-10-21")).toEqual({ mood: "flying", daysAway: 0 });
    expect(mood("2026-10-20")).toEqual({ mood: "waiting", daysAway: 0 });
    expect(mood("2026-10-19")).toEqual({ mood: "cold", daysAway: 1 });
    expect(mood("2026-10-18")).toEqual({ mood: "cold", daysAway: 2 });
    expect(mood("2026-10-17")).toEqual({ mood: "dusty", daysAway: 3 });
    expect(mood("2026-10-14")).toEqual({ mood: "dusty", daysAway: 6 });
    expect(mood("2026-10-13")).toEqual({ mood: "asleep", daysAway: 7 });
    expect(mood("2026-03-01")).toMatchObject({ mood: "asleep" });
  });

  it("is wide awake on the day a learner comes back from a week or more", () => {
    expect(mood("2026-10-13", "2026-10-21")).toEqual({ mood: "awake", daysAway: 0 });
    expect(mood("2026-10-14", "2026-10-21").mood).toBe("flying");
  });
});

describe("moodWords", () => {
  it("has a title and a line for every mood, without an em dash", () => {
    for (const name of ["flying", "waiting", "cold", "dusty", "asleep", "awake"]) {
      const { title, line, picture } = moodWords({ mood: name, daysAway: 3 });
      for (const words of [title, line, picture]) expect(words).toMatch(/^[A-Z0-9].*[a-z.]$/);
      expect(title + line + picture).not.toContain("\u2014");
    }
  });

  it("counts the days away", () => {
    expect(moodWords({ mood: "cold", daysAway: 1 }).line).toContain("1 day on the ramp");
    expect(moodWords({ mood: "cold", daysAway: 2 }).line).toContain("2 days on the ramp");
  });

  it("says what one question does for a streak, only when there is one to keep", () => {
    expect(moodWords({ mood: "waiting", daysAway: 0 }, 5).line).toContain("5 day streak");
    expect(moodWords({ mood: "waiting", daysAway: 0 }).line).not.toContain("streak");
    expect(moodWords({ mood: "cold", daysAway: 1 }, 5).line).toContain("weather day");
  });
});
