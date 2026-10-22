import { describe, expect, it } from "vitest";
import { courseAndDistance, eteMinutes, formatCourse, fuelGallons, planLeg, toMagnetic, windCorrection } from "../nav-math";

describe("courseAndDistance", () => {
  it("measures a training-area route", () => {
    const r = courseAndDistance({ x: 20, y: 20 }, { x: 130, y: 30 });
    expect(r.distanceNm).toBeCloseTo(110.45, 2);
    expect(r.trueCourse).toBeCloseTo(84.81, 2);
  });

  it("returns courses in 0..360", () => {
    expect(courseAndDistance({ x: 0, y: 10 }, { x: 0, y: 0 }).trueCourse).toBeCloseTo(180, 6);
    expect(courseAndDistance({ x: 10, y: 0 }, { x: 0, y: 0 }).trueCourse).toBeCloseTo(270, 6);
    expect(courseAndDistance({ x: 1, y: 0 }, { x: 0, y: 10 }).trueCourse).toBeGreaterThan(354);
  });
});

describe("windCorrection", () => {
  it("corrects left for a wind from the left", () => {
    const w = windCorrection({ trueCourse: 90, tas: 105, windFrom: 360, windSpeed: 20 });
    expect(w.wca).toBeCloseTo(-10.98, 2);
    expect(w.trueHeading).toBeCloseTo(79.02, 2);
    expect(w.groundspeed).toBeCloseTo(103.08, 2);
    expect(w.valid).toBe(true);
  });

  it("handles direct headwinds and tailwinds", () => {
    expect(windCorrection({ trueCourse: 360, tas: 105, windFrom: 360, windSpeed: 20 })).toMatchObject({ wca: 0, groundspeed: 85 });
    expect(windCorrection({ trueCourse: 180, tas: 105, windFrom: 360, windSpeed: 20 }).groundspeed).toBeCloseTo(125, 6);
  });

  it("treats calm wind as no correction", () => {
    expect(windCorrection({ trueCourse: 45, tas: 105, windFrom: 0, windSpeed: 0 })).toMatchObject({ wca: 0, trueHeading: 45, groundspeed: 105 });
  });

  it("flags a crosswind the airplane cannot correct for", () => {
    expect(windCorrection({ trueCourse: 90, tas: 50, windFrom: 360, windSpeed: 60 }).valid).toBe(false);
  });
});

describe("conversions", () => {
  it("applies east and west variation", () => {
    expect(toMagnetic(85, { degrees: 8, direction: "E" })).toBe(77);
    expect(toMagnetic(220, { degrees: 12, direction: "W" })).toBe(232);
    expect(toMagnetic(5, { degrees: 8, direction: "E" })).toBe(357);
  });

  it("computes time and fuel", () => {
    expect(eteMinutes(90, 120)).toBe(45);
    expect(fuelGallons(45, 8)).toBe(6);
  });

  it("formats courses with three digits", () => {
    expect(formatCourse(84.8)).toBe("085°");
    expect(formatCourse(359.6)).toBe("360°");
    expect(formatCourse(0.2)).toBe("360°");
    expect(formatCourse(7)).toBe("007°");
  });
});

describe("planLeg", () => {
  it("combines every step of the plan", () => {
    const plan = planLeg({
      from: { x: 20, y: 20 },
      to: { x: 130, y: 30 },
      tas: 105,
      wind: { from: 0, speed: 0 },
      variation: { degrees: 8, direction: "E" },
      fuelBurnGph: 8,
      reserveMinutes: 30,
    });
    expect(plan.magneticHeading).toBeCloseTo(76.81, 2);
    expect(plan.eteMinutes).toBeCloseTo(63.12, 2);
    expect(plan.tripFuel).toBeCloseTo(8.42, 2);
    expect(plan.reserveFuel).toBe(4);
    expect(plan.totalFuel).toBeCloseTo(12.42, 2);
  });
});
