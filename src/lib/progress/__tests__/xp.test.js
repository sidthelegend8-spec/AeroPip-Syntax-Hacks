import { describe, expect, it } from "vitest";
import { XP_RULES, lessonXp, practiceXp } from "../xp";

const completion = (lessonId, day, xp, firstCompletion) => ({
  type: "lesson.completed",
  lessonId,
  day,
  xp,
  firstCompletion,
});
const practice = (day, xp, mode = "mixed") => ({ type: "practice.completed", day, xp, mode });

describe("lessonXp", () => {
  it("awards base plus an accuracy bonus on first completion", () => {
    expect(lessonXp({ lessonId: "a", accuracy: 1, day: "2026-10-21" }, [])).toEqual({ xp: 25, firstCompletion: true });
    expect(lessonXp({ lessonId: "a", accuracy: 0.5, day: "2026-10-21" }, [])).toEqual({ xp: 20, firstCompletion: true });
    expect(lessonXp({ lessonId: "a", accuracy: 0, day: "2026-10-21" }, []).xp).toBe(XP_RULES.lessonBase);
  });

  it("clamps accuracy to 0..1", () => {
    expect(lessonXp({ lessonId: "a", accuracy: 3, day: "2026-10-21" }, []).xp).toBe(25);
  });

  it("gives the first replay of the day 5 XP and later replays 0", () => {
    const prior = [completion("a", "2026-10-21", 25, true)];
    expect(lessonXp({ lessonId: "a", accuracy: 1, day: "2026-10-21" }, prior)).toEqual({ xp: 5, firstCompletion: false });
    const afterReplay = [...prior, completion("a", "2026-10-21", 5, false)];
    expect(lessonXp({ lessonId: "a", accuracy: 1, day: "2026-10-21" }, afterReplay).xp).toBe(0);
  });

  it("allows another rewarded replay on a new day", () => {
    const prior = [completion("a", "2026-10-20", 25, true), completion("a", "2026-10-20", 5, false)];
    expect(lessonXp({ lessonId: "a", accuracy: 1, day: "2026-10-21" }, prior).xp).toBe(5);
  });

  it("treats other lessons independently", () => {
    const prior = [completion("a", "2026-10-21", 25, true)];
    expect(lessonXp({ lessonId: "b", accuracy: 1, day: "2026-10-21" }, prior).firstCompletion).toBe(true);
  });
});

describe("practiceXp", () => {
  const day = "2026-10-21";

  it("needs at least five questions for a practice session", () => {
    expect(practiceXp({ mode: "mixed", total: 4, correct: 4, day }, [])).toBe(0);
    expect(practiceXp({ mode: "mixed", total: 5, correct: 4, day }, [])).toBe(4);
  });

  it("caps a session at 20 XP", () => {
    expect(practiceXp({ mode: "timed", total: 30, correct: 28, day }, [])).toBe(20);
  });

  it("caps practice XP at 60 per day across sessions", () => {
    const prior = [practice(day, 20), practice(day, 20), practice(day, 15)];
    expect(practiceXp({ mode: "mixed", total: 10, correct: 10, day }, prior)).toBe(5);
    expect(practiceXp({ mode: "mixed", total: 10, correct: 10, day }, [...prior, practice(day, 5)])).toBe(0);
  });

  it("does not count other days toward the daily cap", () => {
    const prior = [practice("2026-10-20", 20), practice("2026-10-20", 20), practice("2026-10-20", 20)];
    expect(practiceXp({ mode: "mixed", total: 10, correct: 10, day }, prior)).toBe(10);
  });

  it("awards 2 XP per cleared review item, capped at 20, with no minimum size", () => {
    expect(practiceXp({ mode: "review", total: 2, correct: 2, day }, [])).toBe(4);
    expect(practiceXp({ mode: "review", total: 15, correct: 12, day }, [])).toBe(20);
  });
});
