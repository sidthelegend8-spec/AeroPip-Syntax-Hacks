import { describe, expect, it } from "vitest";
import { lessonSchema, questionSchema } from "../schema";

// Validate every lesson file on disk, whether or not it is wired into a subject yet.
const modules = import.meta.glob("../lessons/*/*.js", { eager: true });
const lessons = Object.entries(modules)
  .filter(([path]) => !path.endsWith("/index.js"))
  .map(([path, mod]) => ({ path, lesson: mod.default }));

const SUBJECT_IDS = ["flight-fundamentals", "navigation", "airspace", "weather", "performance"];

function questionsOf(lesson) {
  return [
    ...lesson.steps.filter((s) => s.type === "question").map((s) => s.question),
    ...(lesson.practiceQuestions ?? []),
  ];
}

function collectStrings(value, out = []) {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => collectStrings(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => collectStrings(v, out));
  return out;
}

describe("lesson content", () => {
  it("finds lesson files", () => {
    expect(lessons.length).toBeGreaterThan(0);
  });

  for (const { path, lesson } of lessons) {
    describe(path, () => {
      it("matches the lesson schema", () => {
        const result = lessonSchema.safeParse(lesson);
        if (!result.success) throw new Error(JSON.stringify(result.error.issues, null, 2));
      });

      it("belongs to a known subject and its folder", () => {
        expect(SUBJECT_IDS).toContain(lesson.subjectId);
        expect(path).toContain(`/${lesson.subjectId}/`);
        expect(path.endsWith(`/${lesson.id}.js`)).toBe(true);
      });

      it("has unique step ids", () => {
        const ids = lesson.steps.filter((s) => s.id).map((s) => s.id);
        expect(new Set(ids).size).toBe(ids.length);
      });

      it("teaches before it tests and has enough practice", () => {
        expect(lesson.steps[0].type).not.toBe("question");
        const stepQuestions = lesson.steps.filter((s) => s.type === "question").length;
        if (lesson.isReview) {
          expect(stepQuestions).toBeGreaterThanOrEqual(8);
        } else {
          expect(stepQuestions).toBeGreaterThanOrEqual(3);
          expect(lesson.practiceQuestions.length).toBeGreaterThanOrEqual(3);
          const hasExample = lesson.steps.some((s) => s.callouts?.some((c) => c.kind === "example"));
          expect(hasExample, "needs at least one example callout").toBe(true);
        }
      });

      it("keeps numeric questions well-formed", () => {
        for (const q of questionsOf(lesson).filter((q) => q.format === "numeric")) {
          expect(Number.isFinite(q.answer)).toBe(true);
          expect(q.tolerance).toBeLessThanOrEqual(Math.max(1, Math.abs(q.answer) * 0.1));
        }
      });

      it("uses no em dashes in learner-facing text", () => {
        const offenders = collectStrings(lesson).filter((s) => s.includes("—"));
        expect(offenders).toEqual([]);
      });
    });
  }

  it("has globally unique lesson, question and concept ids", () => {
    const lessonIds = lessons.map((l) => l.lesson.id);
    const questionIds = lessons.flatMap((l) => questionsOf(l.lesson).map((q) => q.id));
    const conceptIds = lessons.flatMap((l) => l.lesson.concepts.map((c) => c.id));
    const dupes = (arr) => arr.filter((v, i) => arr.indexOf(v) !== i);
    expect(dupes(lessonIds)).toEqual([]);
    expect(dupes(questionIds)).toEqual([]);
    expect(dupes(conceptIds)).toEqual([]);
  });

  it("only tags questions with concepts from the same subject, and tests every concept", () => {
    for (const subjectId of SUBJECT_IDS) {
      const subjectLessons = lessons.map((l) => l.lesson).filter((l) => l.subjectId === subjectId);
      const defined = new Set(subjectLessons.flatMap((l) => l.concepts.map((c) => c.id)));
      const used = new Set();
      for (const lesson of subjectLessons) {
        for (const q of questionsOf(lesson)) {
          expect(questionSchema.safeParse(q).success).toBe(true);
          for (const c of q.conceptIds) {
            expect(defined.has(c), `${q.id} uses unknown concept ${c}`).toBe(true);
            used.add(c);
          }
        }
      }
      const untested = [...defined].filter((c) => !used.has(c));
      expect(untested).toEqual([]);
    }
  });
});
