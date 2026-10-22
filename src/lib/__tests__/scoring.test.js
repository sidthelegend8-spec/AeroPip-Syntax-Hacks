import { describe, expect, it } from "vitest";
import { checkAnswer, isResponseComplete, parseNumber } from "../scoring";

const mc = { format: "multiple-choice", options: [{ id: "a" }, { id: "b" }], answer: "b" };
const tf = { format: "true-false", answer: false };
const match = {
  format: "match",
  pairs: [
    { id: "p1", term: "A", definition: "1" },
    { id: "p2", term: "B", definition: "2" },
    { id: "p3", term: "C", definition: "3" },
  ],
};
const order = { format: "order", items: [{ id: "x" }, { id: "y" }, { id: "z" }] };
const numeric = { format: "numeric", answer: 45, tolerance: 1, unit: "min" };
const identify = { format: "identify", answer: "elevator" };

describe("checkAnswer", () => {
  it("scores choice formats", () => {
    expect(checkAnswer(mc, "b").correct).toBe(true);
    expect(checkAnswer(mc, "a").correct).toBe(false);
    expect(checkAnswer({ ...mc, format: "scenario" }, "b").correct).toBe(true);
    expect(checkAnswer({ ...mc, format: "image-choice" }, "a").correct).toBe(false);
  });

  it("scores true/false", () => {
    expect(checkAnswer(tf, false).correct).toBe(true);
    expect(checkAnswer(tf, true).correct).toBe(false);
  });

  it("scores matching and reports each pair", () => {
    expect(checkAnswer(match, { p1: "p1", p2: "p2", p3: "p3" }).correct).toBe(true);
    const wrong = checkAnswer(match, { p1: "p2", p2: "p1", p3: "p3" });
    expect(wrong.correct).toBe(false);
    expect(wrong.pairs).toEqual({ p1: false, p2: false, p3: true });
  });

  it("scores ordering and reports positions", () => {
    expect(checkAnswer(order, ["x", "y", "z"]).correct).toBe(true);
    const wrong = checkAnswer(order, ["y", "x", "z"]);
    expect(wrong.correct).toBe(false);
    expect(wrong.positions).toEqual([false, false, true]);
  });

  it("scores numeric answers within tolerance", () => {
    expect(checkAnswer(numeric, "45").correct).toBe(true);
    expect(checkAnswer(numeric, "46").correct).toBe(true);
    expect(checkAnswer(numeric, "44.5").correct).toBe(true);
    expect(checkAnswer(numeric, "47").correct).toBe(false);
    expect(checkAnswer(numeric, "abc")).toEqual({ correct: false, invalid: true });
  });

  it("scores identify questions", () => {
    expect(checkAnswer(identify, "elevator").correct).toBe(true);
    expect(checkAnswer(identify, "rudder").correct).toBe(false);
  });

  it("rejects unknown formats", () => {
    expect(() => checkAnswer({ format: "essay" }, "x")).toThrow();
  });
});

describe("parseNumber", () => {
  it("accepts common written forms", () => {
    expect(parseNumber("1,250")).toBe(1250);
    expect(parseNumber(" 085 ")).toBe(85);
    expect(parseNumber("4.5")).toBe(4.5);
    expect(parseNumber("077°")).toBe(77);
    expect(parseNumber("-12")).toBe(-12);
    expect(parseNumber(12)).toBe(12);
  });

  it("rejects text, empty input and malformed numbers", () => {
    expect(parseNumber("")).toBeNull();
    expect(parseNumber("12 knots")).toBeNull();
    expect(parseNumber("1,2,3")).toBeNull();
    expect(parseNumber(null)).toBeNull();
  });
});

describe("isResponseComplete", () => {
  it("knows when each format can be checked", () => {
    expect(isResponseComplete(mc, null)).toBe(false);
    expect(isResponseComplete(mc, "a")).toBe(true);
    expect(isResponseComplete(tf, false)).toBe(true);
    expect(isResponseComplete(tf, undefined)).toBe(false);
    expect(isResponseComplete(match, { p1: "p1", p2: "p2" })).toBe(false);
    expect(isResponseComplete(match, { p1: "p1", p2: "p2", p3: "p3" })).toBe(true);
    expect(isResponseComplete(order, ["x", "y", "z"])).toBe(true);
    expect(isResponseComplete(numeric, "  ")).toBe(false);
    expect(isResponseComplete(numeric, "4")).toBe(true);
    expect(isResponseComplete(identify, "rudder")).toBe(true);
  });
});
