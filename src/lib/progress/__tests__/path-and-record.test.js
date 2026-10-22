import { describe, expect, it } from "vitest";
import { eventSchema } from "../events";
import { isLessonUnlocked, lessonStates, pickCurrentSubject } from "../path";
import { buildAnswerEvent, buildLessonCompletedEvent, buildPracticeCompletedEvent } from "../record";

describe("lessonStates", () => {
  const ids = ["a", "b", "c", "d"];

  it("opens only the first lesson for a new learner", () => {
    expect(lessonStates(ids, new Set()).map((l) => l.state)).toEqual(["current", "locked", "locked", "locked"]);
  });

  it("marks completed lessons and the next one", () => {
    expect(lessonStates(ids, new Set(["a", "b"])).map((l) => l.state)).toEqual([
      "completed",
      "completed",
      "current",
      "locked",
    ]);
  });

  it("shows the next lesson as available in a subject the learner is not focused on", () => {
    expect(lessonStates(ids, new Set(["a"]), { isCurrentSubject: false })[1].state).toBe("available");
  });

  it("checks unlocking for a single lesson", () => {
    expect(isLessonUnlocked(ids, new Set(), "a")).toBe(true);
    expect(isLessonUnlocked(ids, new Set(), "b")).toBe(false);
    expect(isLessonUnlocked(ids, new Set(["a"]), "b")).toBe(true);
    expect(isLessonUnlocked(ids, new Set(), "zzz")).toBe(false);
  });
});

describe("pickCurrentSubject", () => {
  const subjects = [
    { id: "ff", lessonIds: ["a", "b"] },
    { id: "nav", lessonIds: ["n1"] },
  ];
  it("prefers the last active subject that still has lessons", () => {
    expect(pickCurrentSubject(subjects, new Set(), "nav")).toBe("nav");
    expect(pickCurrentSubject(subjects, new Set(["n1"]), "nav")).toBe("ff");
    expect(pickCurrentSubject(subjects, new Set(), null)).toBe("ff");
  });
});

describe("event builders", () => {
  const ctx = { now: new Date("2026-10-21T05:30:00Z"), timeZone: "America/Los_Angeles", dailyGoal: 20 };

  it("stamps answers with the local day and validates", () => {
    const e = buildAnswerEvent(
      { questionId: "q", lessonId: "l", subjectId: "s", conceptIds: ["c"], correct: true, context: "lesson", sessionId: "x" },
      ctx,
    );
    expect(e.day).toBe("2026-10-20");
    expect(eventSchema.safeParse(e).success).toBe(true);
  });

  it("computes lesson XP from the existing log", () => {
    const first = buildLessonCompletedEvent([], { lessonId: "l", subjectId: "s", sessionId: "x", correctFirstTry: 4, total: 4 }, ctx);
    expect(first).toMatchObject({ xp: 25, firstCompletion: true, accuracy: 1, goalAtTime: 20 });
    expect(eventSchema.safeParse(first).success).toBe(true);
    const replay = buildLessonCompletedEvent([first], { lessonId: "l", subjectId: "s", sessionId: "y", correctFirstTry: 2, total: 4 }, ctx);
    expect(replay).toMatchObject({ xp: 5, firstCompletion: false });
  });

  it("computes practice XP and validates", () => {
    const e = buildPracticeCompletedEvent(
      [],
      { sessionId: "p", mode: "timed", total: 10, correct: 7, durationSec: 312.4, timed: true, byConcept: { c: { correct: 7, total: 10 } } },
      ctx,
    );
    expect(e).toMatchObject({ xp: 7, durationSec: 312 });
    expect(eventSchema.safeParse(e).success).toBe(true);
  });
});
