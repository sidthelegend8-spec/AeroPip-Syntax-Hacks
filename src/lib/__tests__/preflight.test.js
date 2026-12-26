import { describe, expect, it } from "vitest";
import { getQuestionPool } from "@/content";
import { WAKE_UP_QUESTIONS, preflightQuestions } from "../preflight";

const entry = (id, lessonId, format = "multiple-choice") => ({ question: { id, format, conceptIds: ["c"] }, lessonId, subjectId: "s" });
const pool = [entry("a1", "a"), entry("a2", "a"), entry("a3", "a", "match"), entry("b1", "b", "true-false"), entry("b2", "b"), entry("c1", "c"), entry("d1", "d")];
const answer = (at, correct = true) => ({ at: `2026-10-${at}T10:00:00.000Z`, correct });
const progress = (over = {}) => ({ completedLessonIds: new Set(["a", "b", "c"]), lastAnswers: {}, mood: { mood: "waiting", daysAway: 0 }, ...over });
const ids = (p, today = "2026-10-21") => preflightQuestions({ pool, progress: p, today }).map((e) => e.question.id);

describe("preflightQuestions", () => {
  it("asks one quick question from a finished lesson", () => {
    for (let day = 10; day < 31; day += 1) {
      const [id, ...rest] = ids(progress(), `2026-10-${day}`);
      expect(rest).toEqual([]);
      expect(["a1", "a2", "b1", "b2", "c1"]).toContain(id);
    }
  });

  it("asks the same question all day and moves on the next day", () => {
    expect(ids(progress())).toEqual(ids(progress()));
    const asked = new Set(Array.from({ length: 12 }, (_, i) => ids(progress(), `2026-10-${10 + i}`)[0]));
    expect(asked.size).toBeGreaterThan(1);
  });

  it("starts with questions never answered, then the one answered longest ago", () => {
    const lastAnswers = { a1: answer(12), a2: answer(11), b1: answer(10), c1: answer(13) };
    expect(ids(progress({ lastAnswers }))).toEqual(["b2"]);
    expect(ids(progress({ lastAnswers: { ...lastAnswers, b2: answer(14) } }))).toEqual(["b1"]);
  });

  it("wakes Pip with three questions the learner got right, from different lessons", () => {
    const lastAnswers = { a1: answer(10), a2: answer(10), b1: answer(10), b2: answer(10, false), c1: answer(10) };
    const picked = ids(progress({ lastAnswers, mood: { mood: "asleep", daysAway: 9 } }));
    expect(picked).toHaveLength(WAKE_UP_QUESTIONS);
    expect(picked).toContain("b1");
    expect(picked).toContain("c1");
    expect(picked).not.toContain("b2");
  });

  it("still finds three when fewer were answered right", () => {
    const picked = ids(progress({ lastAnswers: { a1: answer(10) }, mood: { mood: "asleep", daysAway: 9 } }));
    expect(picked).toHaveLength(3);
    expect(picked[0]).toBe("a1");
    expect(new Set(picked).size).toBe(3);
  });

  it("has nothing to ask before a lesson is finished", () => {
    expect(ids(progress({ completedLessonIds: new Set() }))).toEqual([]);
  });

  it("can wake Pip after any single real lesson", () => {
    const real = getQuestionPool();
    for (const lessonId of new Set(real.map((e) => e.lessonId))) {
      const picked = preflightQuestions({ pool: real, progress: progress({ completedLessonIds: new Set([lessonId]), mood: { mood: "asleep", daysAway: 9 } }), today: "2026-10-21" });
      expect(picked, lessonId).toHaveLength(3);
    }
  });
});
