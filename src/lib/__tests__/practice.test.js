import { describe, expect, it } from "vitest";
import { buildPracticeSet, recommendFromResults, scoreSet, seededShuffle } from "../practice";

const q = (id, lessonId, subjectId, conceptIds = ["c-" + lessonId]) => ({
  question: { id, conceptIds },
  lessonId,
  subjectId,
});
const pool = [
  q("a1", "l1", "ff"),
  q("a2", "l1", "ff"),
  q("a3", "l1", "ff"),
  q("b1", "l2", "ff"),
  q("b2", "l2", "ff"),
  q("n1", "l3", "nav"),
  q("n2", "l3", "nav"),
];

describe("seededShuffle", () => {
  it("is deterministic for a seed and keeps every item", () => {
    const one = seededShuffle([1, 2, 3, 4, 5], 42);
    expect(seededShuffle([1, 2, 3, 4, 5], 42)).toEqual(one);
    expect([...one].sort()).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("buildPracticeSet", () => {
  it("limits lesson practice to that lesson", () => {
    const set = buildPracticeSet({ mode: "lesson", lessonId: "l2", count: 10, pool, seed: 1 });
    expect(set.map((s) => s.question.id).sort()).toEqual(["b1", "b2"]);
  });

  it("limits subject practice to that subject and spreads across lessons", () => {
    const set = buildPracticeSet({ mode: "subject", subjectId: "ff", count: 4, pool, seed: 3 });
    expect(set).toHaveLength(4);
    expect(set.every((s) => s.subjectId === "ff")).toBe(true);
    expect(new Set(set.map((s) => s.lessonId))).toEqual(new Set(["l1", "l2"]));
  });

  it("mixes both subjects in mixed and timed mode", () => {
    for (const mode of ["mixed", "timed"]) {
      const set = buildPracticeSet({ mode, count: 6, pool, seed: 7 });
      expect(new Set(set.map((s) => s.subjectId))).toEqual(new Set(["ff", "nav"]));
    }
  });

  it("uses exactly the review queue in review mode", () => {
    const reviewQueue = [{ questionId: "n2" }, { questionId: "a1" }];
    const set = buildPracticeSet({ mode: "review", count: 10, pool, reviewQueue, seed: 1 });
    expect(set.map((s) => s.question.id)).toEqual(["n2", "a1"]);
  });

  it("draws weak-area questions from the weakest concepts first, covering each weak concept", () => {
    const set = buildPracticeSet({ mode: "weak", count: 4, pool, weakConcepts: ["c-l3", "c-l1"], seed: 1 });
    expect(set).toHaveLength(4);
    expect(set[0].lessonId).toBe("l3");
    expect(set.filter((s) => s.lessonId === "l3")).toHaveLength(2);
    expect(set.filter((s) => s.lessonId === "l1")).toHaveLength(2);
  });

  it("returns an empty set when there is nothing to draw from", () => {
    expect(buildPracticeSet({ mode: "review", count: 10, pool, reviewQueue: [], seed: 1 })).toEqual([]);
    expect(buildPracticeSet({ mode: "weak", count: 10, pool, weakConcepts: [], seed: 1 })).toEqual([]);
  });
});

describe("scoreSet", () => {
  it("adds up by concept and lesson, counting unanswered questions as wrong", () => {
    const items = [pool[0], pool[1], pool[5]];
    expect(scoreSet(items, [{ correct: true }, { correct: false }])).toEqual({
      correct: 1,
      byConcept: { "c-l1": { correct: 1, total: 2 }, "c-l3": { correct: 0, total: 1 } },
      byLesson: { l1: { correct: 1, total: 2 }, l3: { correct: 0, total: 1 } },
    });
  });
});

describe("recommendFromResults", () => {
  it("recommends the lowest-scoring concepts below 70%", () => {
    const recs = recommendFromResults(
      { c1: { correct: 1, total: 4 }, c2: { correct: 3, total: 3 }, c3: { correct: 1, total: 2 } },
      { c1: "l1", c2: "l2", c3: "l3" },
    );
    expect(recs).toEqual([
      { conceptId: "c1", lessonId: "l1", accuracy: 0.25 },
      { conceptId: "c3", lessonId: "l3", accuracy: 0.5 },
    ]);
  });
});
