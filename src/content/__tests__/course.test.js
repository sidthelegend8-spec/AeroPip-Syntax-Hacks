import { describe, expect, it } from "vitest";
import { isComplete, isRight, answerText } from "@/lib/grade";
import { LESSONS, TOPICS, questionsOf } from "../course";
import { GUIDE, SKILLS } from "../radio/guide";
import { MISSIONS } from "../radio";

const questions = LESSONS.flatMap(questionsOf);
const rightAnswer = (q) => ({ order: () => q.items.map((i) => i.id), match: () => Object.fromEntries(q.pairs.map((p) => [p.id, p.id])), numeric: () => String(q.answer) })[q.format]?.() ?? q.answer;

describe("lessons", () => {
  it("has ten lessons in order, each with its sources", () => {
    expect(LESSONS.map((l) => l.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    for (const l of LESSONS) for (const r of l.references) expect(r, l.id).toMatchObject({ title: expect.any(String), docId: expect.any(String), url: expect.stringMatching(/^https:\/\/www\.(faa|ecfr)\.gov\//) });
  });
  it("gives every question an id of its own and topics that exist", () => {
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
    for (const q of questions) for (const id of q.conceptIds) expect(TOPICS[id], `${q.id}: ${id}`).toBeDefined();
  });
  it.each(questions.map((q) => [q.id, q]))("%s accepts its own answer", (_, q) => {
    expect(isComplete(q, rightAnswer(q))).toBe(true);
    expect(isRight(q, rightAnswer(q))).toBe(true);
    expect(answerText(q)).toBeTruthy();
    if (q.options) expect(q.options.some((o) => o.id === q.answer)).toBe(true);
  });
  it("uses no long dashes", () => {
    expect(JSON.stringify([LESSONS, GUIDE, MISSIONS])).not.toMatch(/[\u2013\u2014]/);
  });
});

describe("radio guide", () => {
  it("explains every skill a call is marked on", () => {
    const keys = new Set(MISSIONS.flatMap((m) => m.exchanges.flatMap((e) => e.needs.map((n) => n.key))));
    for (const key of keys) expect(SKILLS[key], key).toBeDefined();
    for (const { guide } of Object.values(SKILLS)) expect(GUIDE.some((g) => g.id === guide), guide).toBe(true);
  });
  it("names a source and a mission to practice for every part", () => {
    for (const part of GUIDE) {
      expect(part.source).toMatch(/AIM|Glossary/);
      expect(MISSIONS.some((m) => m.id === part.mission), part.id).toBe(true);
    }
  });
});
