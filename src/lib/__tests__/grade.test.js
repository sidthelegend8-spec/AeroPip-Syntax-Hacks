import { describe, expect, it } from "vitest";
import { answerText, isComplete, isRight, readNumber, shuffled } from "../grade";

const choice = { format: "multiple-choice", options: [{ id: "a", text: "Up" }, { id: "b", text: "Down" }], answer: "b" };
const number = { format: "numeric", answer: 1210, tolerance: 10, unit: "ft" };
const order = { format: "order", items: [{ id: "x", text: "First" }, { id: "y", text: "Second" }, { id: "z", text: "Third" }] };
const match = { format: "match", pairs: [{ id: "p", term: "T1", definition: "D1" }, { id: "q", term: "T2", definition: "D2" }] };

describe("grading", () => {
  it("knows a right choice, also for true or false", () => {
    expect(isRight(choice, "b")).toBe(true);
    expect(isRight(choice, "a")).toBe(false);
    expect(isRight({ format: "true-false", answer: false }, false)).toBe(true);
    expect(isRight({ format: "true-false", answer: false }, true)).toBe(false);
  });
  it("accepts a number within the tolerance, written the way people write it", () => {
    for (const text of ["1210", "1,210", " 1210 ft", "1200", "1220"]) expect(isRight(number, text), text).toBe(true);
    for (const text of ["1199", "1221", "", "ten"]) expect(isRight(number, text), text).toBe(false);
    expect(readNumber("-4.5 in")).toBe(-4.5);
    expect(readNumber("3 or 4")).toBeNull();
  });
  it("checks an order and a set of pairs as a whole", () => {
    expect(isRight(order, ["x", "y", "z"])).toBe(true);
    expect(isRight(order, ["y", "x", "z"])).toBe(false);
    expect(isRight(match, { p: "p", q: "q" })).toBe(true);
    expect(isRight(match, { p: "q", q: "p" })).toBe(false);
  });
  it("knows when an answer is finished", () => {
    expect(isComplete(choice, undefined)).toBe(false);
    expect(isComplete({ format: "true-false" }, false)).toBe(true);
    expect(isComplete(number, "12")).toBe(true);
    expect(isComplete(number, "abc")).toBe(false);
    expect(isComplete(match, { p: "p" })).toBe(false);
    expect(isComplete(match, { p: "p", q: "q" })).toBe(true);
  });
  it("says the right answer in words", () => {
    expect(answerText(choice)).toBe("Down");
    expect(answerText({ format: "true-false", answer: false })).toBe("False");
    expect(answerText(number)).toBe("1,210 ft");
    expect(answerText(order)).toBe("First, then Second, then Third");
    expect(answerText(match)).toBe("T1: D1. T2: D2");
    expect(answerText({ format: "identify", answer: "aft-limit" })).toBe("Aft limit");
  });
  it("shuffles the same way every time, and never into the finished order", () => {
    const items = ["a", "b", "c", "d"];
    expect(shuffled(items, "question-1")).toEqual(shuffled(items, "question-1"));
    expect([...shuffled(items, "question-1")].sort()).toEqual(items);
    for (let i = 0; i < 50; i++) expect(shuffled(items, `q${i}`)).not.toEqual(items);
  });
});
