import { describe, expect, it } from "vitest";
import { heading, keyframes, measure, pathData } from "../flight";
import { OPENING_CSS, planeAt } from "../opening";
import { RUNWAY_Y, TAKEOFF_CSS, flown, pipAt } from "../takeoff";

const TIMES = Array.from({ length: 101 }, (_, i) => i / 100);

describe("a flight path", () => {
  const line = [[0, 0], [[10, 0], [20, 0], [30, 0]]];

  it("is measured by distance, from the first point to the last", () => {
    const { length, at } = measure(line);
    expect(length).toBeCloseTo(30, 5);
    expect(at(0)).toEqual([0, 0]);
    expect(at(0.5)[0]).toBeCloseTo(15, 1);
    expect(at(1)).toEqual([30, 0]);
    expect(at(2)).toEqual([30, 0]); // never past the end
  });

  it("knows which way it points", () => {
    expect(heading(measure(line), 0.5)).toBeCloseTo(0, 5);
    expect(heading(measure([[0, 0], [[0, -10], [0, -20], [0, -30]]]), 0.5)).toBeCloseTo(-90, 5);
  });

  it("draws the same path in SVG", () => {
    expect(pathData(line)).toBe("M0 0 C10 0, 20 0, 30 0");
  });

  it("becomes keyframes from 0% to 100%", () => {
    expect(keyframes("x", 2, (t) => ({ opacity: t }))).toBe("@keyframes x{0%{opacity:0}50%{opacity:0.5}100%{opacity:1}}");
  });
});

describe("Pip's takeoff", () => {
  it("starts on the runway, level, and ends in the air, nose up", () => {
    expect(pipAt(0)).toMatchObject({ x: 34, y: RUNWAY_Y });
    expect(Math.abs(pipAt(0).tilt)).toBe(0);
    expect(pipAt(1)).toMatchObject({ x: 286, y: 66 });
    expect(pipAt(1).tilt).toBeLessThan(-10);
  });

  it("only moves forward and never sinks into the runway", () => {
    TIMES.slice(1).forEach((t, i) => {
      expect(flown(t)).toBeGreaterThanOrEqual(flown(TIMES[i]));
      expect(pipAt(t).x).toBeGreaterThanOrEqual(pipAt(TIMES[i]).x);
      expect(pipAt(t).y).toBeLessThanOrEqual(RUNWAY_Y);
    });
  });

  it("keeps all of Pip inside the 340 x 190 picture", () => {
    for (const t of TIMES) {
      expect(pipAt(t).x + 47).toBeLessThanOrEqual(340); // half of 240 x 0.39
      expect(pipAt(t).y - 47).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("the home page opening", () => {
  it("ends exactly where the still picture has the plane", () => {
    expect(planeAt(1)).toEqual({ x: 428, y: 29, tilt: 33, scale: 1 });
    expect(planeAt(0.999).x).toBeCloseTo(428, 0);
    expect(planeAt(0.999).y).toBeCloseTo(29, 0);
  });

  it("starts smaller, at the far end of the trail", () => {
    expect(planeAt(0).scale).toBe(0.5);
    expect(planeAt(0).x).toBeLessThan(200);
  });
});

it("writes style text with nothing that could end a <style> tag or break a number", () => {
  for (const css of [TAKEOFF_CSS, OPENING_CSS]) expect(css).not.toMatch(/[<>&]|NaN|Infinity|undefined|e-\d/);
});
