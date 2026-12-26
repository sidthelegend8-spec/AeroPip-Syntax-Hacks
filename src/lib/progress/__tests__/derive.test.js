import { describe, expect, it } from "vitest";
import { deriveProgress } from "../derive";
import { eventSchema } from "../events";
import { buildAnswerEvent, buildLessonCompletedEvent, buildPracticeCompletedEvent } from "../record";

const catalog = {
  subjects: [
    { id: "flight-fundamentals", lessonIds: ["f1", "f2"], conceptIds: ["c1", "c2"] },
    { id: "navigation", lessonIds: ["n1"], conceptIds: ["n-c1"] },
  ],
};
const profile = { dailyGoal: 20, timeZone: "UTC" };

function day(d, h = 12) {
  return { now: new Date(`2026-10-${d}T${String(h).padStart(2, "0")}:00:00Z`), timeZone: "UTC", dailyGoal: 20 };
}

function learnerLog() {
  const events = [];
  const push = (e) => events.push(e);
  push(buildAnswerEvent({ questionId: "q1", lessonId: "f1", subjectId: "flight-fundamentals", conceptIds: ["c1"], correct: true, context: "lesson", sessionId: "s1" }, day(19, 10)));
  push(buildAnswerEvent({ questionId: "q2", lessonId: "f1", subjectId: "flight-fundamentals", conceptIds: ["c2"], correct: false, context: "lesson", sessionId: "s1" }, day(19, 11)));
  push(buildAnswerEvent({ questionId: "q2", lessonId: "f1", subjectId: "flight-fundamentals", conceptIds: ["c2"], correct: true, context: "lesson", sessionId: "s1", retry: true }, day(19, 11)));
  push(buildLessonCompletedEvent(events, { lessonId: "f1", subjectId: "flight-fundamentals", sessionId: "s1", correctFirstTry: 1, total: 2 }, day(19, 12)));
  push(buildPracticeCompletedEvent(events, { sessionId: "p1", mode: "mixed", total: 6, correct: 5, durationSec: 100, timed: false }, day(20)));
  push(buildLessonCompletedEvent(events, { lessonId: "f2", subjectId: "flight-fundamentals", sessionId: "s2", correctFirstTry: 3, total: 3 }, day(21)));
  return events;
}

describe("deriveProgress", () => {
  it("handles a brand-new learner", () => {
    const p = deriveProgress({ events: [], profile, today: "2026-10-21", catalog });
    expect(p).toMatchObject({ totalXp: 0, todayXp: 0, lessonsCompleted: 0, goalMet: false });
    expect(p.streak.current).toBe(0);
    expect(p.reviewQueue).toEqual([]);
    expect(p.subjects["flight-fundamentals"].percentComplete).toBe(0);
    expect(p.achievements.every((a) => !a.unlockedAt)).toBe(true);
  });

  it("totals XP, today's XP and goal progress", () => {
    const p = deriveProgress({ events: learnerLog(), profile, today: "2026-10-21", catalog });
    // f1: 15 + round(10 * 0.5) = 20, practice: 5, f2: 25
    expect(p.totalXp).toBe(50);
    expect(p.todayXp).toBe(25);
    expect(p.goalMet).toBe(true);
    expect(p.goalPercent).toBe(100);
  });

  it("derives streaks, lessons and subject completion", () => {
    const p = deriveProgress({ events: learnerLog(), profile, today: "2026-10-21", catalog });
    expect(p.streak).toMatchObject({ current: 3, longest: 3, activeToday: true });
    expect(p.lessonsCompleted).toBe(2);
    expect(p.subjects["flight-fundamentals"]).toMatchObject({ completed: 2, total: 2, percentComplete: 100 });
    expect(p.subjects.navigation.percentComplete).toBe(0);
    expect(p.lessons.f1).toMatchObject({ completions: 1, bestAccuracy: 0.5 });
  });

  it("counts the daily question toward the streak and Pip's mood, not XP or the practice history", () => {
    const events = learnerLog();
    events.push(buildPracticeCompletedEvent(events, { sessionId: "d1", mode: "preflight", total: 1, correct: 1, durationSec: 12, timed: false }, day(23)));
    expect(eventSchema.safeParse(events.at(-1)).success).toBe(true);
    const p = deriveProgress({ events, profile, today: "2026-10-23", catalog });
    expect(p.todayXp).toBe(0);
    expect(p.streak).toMatchObject({ current: 4, activeToday: true });
    expect(p.mood).toEqual({ mood: "flying", daysAway: 0 });
    expect(p.week.map((d) => d.state)).toEqual(["missed", "missed", "done", "done", "done", "weather", "done"]);
    expect(p.preflightDone).toBe(true);
    expect(p.practiceHistory.map((e) => e.mode)).toEqual(["mixed"]);
  });

  it("keeps the course a learner is on when a practice question comes from another", () => {
    const events = learnerLog();
    events.push(buildAnswerEvent({ questionId: "n9", lessonId: "n1", subjectId: "navigation", conceptIds: ["n-c1"], correct: true, context: "practice", sessionId: "d1" }, day(22)));
    expect(deriveProgress({ events, profile, today: "2026-10-22", catalog }).lastActiveSubjectId).toBe("flight-fundamentals");
  });

  it("knows how each question went last time", () => {
    const p = deriveProgress({ events: learnerLog(), profile, today: "2026-10-21", catalog });
    expect(p.lastAnswers.q1).toEqual({ at: "2026-10-19T10:00:00.000Z", correct: true });
    expect(p.lastAnswers.q2.correct).toBe(true); // the retry
    expect(p.mood.mood).toBe("flying");
    expect(p.preflightDone).toBe(false);
  });

  it("keeps the in-lesson retry out of mastery and in the review queue", () => {
    const p = deriveProgress({ events: learnerLog(), profile, today: "2026-10-21", catalog });
    expect(p.concepts.c2).toMatchObject({ attempts: 1, level: "learning" });
    expect(p.reviewQueue.map((q) => q.questionId)).toEqual(["q2"]);
  });

  it("builds a seven-day XP history ending today", () => {
    const p = deriveProgress({ events: learnerLog(), profile, today: "2026-10-21", catalog });
    expect(p.xpHistory).toHaveLength(7);
    expect(p.xpHistory.at(-1)).toEqual({ day: "2026-10-21", xp: 25 });
    expect(p.xpHistory.at(-3)).toEqual({ day: "2026-10-19", xp: 20 });
  });

  it("unlocks achievements from the log", () => {
    const p = deriveProgress({ events: learnerLog(), profile, today: "2026-10-21", catalog });
    const ids = p.achievements.filter((a) => a.unlockedAt).map((a) => a.id);
    expect(ids).toEqual(expect.arrayContaining(["first-flight", "consistent-pilot", "perfect-approach", "goal-reached"]));
    expect(ids).not.toContain("airborne");
  });

  it("lists weak concepts weakest first", () => {
    const p = deriveProgress({ events: learnerLog(), profile, today: "2026-10-21", catalog });
    expect(p.weakConcepts[0]).toBe("c2");
  });

  it("does not let an unsorted log change the result", () => {
    const events = learnerLog();
    const a = deriveProgress({ events, profile, today: "2026-10-21", catalog });
    const b = deriveProgress({ events: [...events].reverse(), profile, today: "2026-10-21", catalog });
    expect(b.totalXp).toBe(a.totalXp);
    expect(b.streak).toEqual(a.streak);
    expect(b.reviewQueue).toEqual(a.reviewQueue);
  });

  it("includes Tally's stage", () => {
    const p = deriveProgress({ events: learnerLog(), profile, today: "2026-10-21", catalog });
    expect(p.tally).toMatchObject({ stage: 1, id: "trainer", checksDue: 0 });
    expect(p.tally.next).toMatchObject({ stage: 2, current: 2, target: 3 });
  });

  it("counts mastered concepts due a refresher as A-checks", () => {
    const events = [10, 11, 12].map((h) =>
      buildAnswerEvent({ questionId: `q${h}`, lessonId: "f1", subjectId: "flight-fundamentals", conceptIds: ["c1"], correct: true, context: "lesson", sessionId: "s1" }, day("01", h)),
    );
    expect(deriveProgress({ events, profile, today: "2026-10-10", catalog }).tally.checksDue).toBe(0);
    expect(deriveProgress({ events, profile, today: "2026-10-30", catalog }).tally.checksDue).toBe(1);
  });
});
