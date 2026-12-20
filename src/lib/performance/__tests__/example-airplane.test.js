import { describe, expect, it } from "vitest";
import {
  EXAMPLE_AIRPLANE,
  EXAMPLE_NOTICE,
  TAKEOFF_TABLE,
  densityAltitude,
  forwardLimitAt,
  isaTempC,
  loadSheet,
  pressureAltitude,
  takeoffDistance,
  windComponents,
} from "../example-airplane";

describe("example airplane", () => {
  it("states its limits", () => {
    expect(EXAMPLE_AIRPLANE.maxWeightLb).toBe(2450);
    expect(EXAMPLE_AIRPLANE.emptyWeightLb).toBe(1680);
    expect(EXAMPLE_AIRPLANE.fuel).toMatchObject({ armIn: 48, usableGal: 50, lbPerGal: 6 });
    expect(EXAMPLE_AIRPLANE.demonstratedCrosswindKt).toBe(15);
    expect(EXAMPLE_NOTICE).toBe("Example airplane. Never use these numbers for a real flight; use your airplane's POH.");
  });

  it("has a forward CG limit of 35.0 in up to 1,950 lb, rising in a straight line to 40.0 in at 2,450 lb, and an aft limit of 46.0 in", () => {
    expect(forwardLimitAt(1600)).toBe(35);
    expect(forwardLimitAt(1950)).toBe(35);
    expect(forwardLimitAt(2200)).toBeCloseTo(37.5, 5);
    expect(forwardLimitAt(2450)).toBe(40);
    expect(EXAMPLE_AIRPLANE.aftLimitIn).toBe(46);
  });
});

describe("loadSheet", () => {
  const load = { front: 320, rear: 0, baggage: 40, fuelGal: 40 };

  it("multiplies weight by arm, adds the moments and divides to find the CG", () => {
    const s = loadSheet(load);
    expect(s.rows.map((r) => [r.id, r.weightLb, r.armIn, r.momentLbIn])).toEqual([
      ["empty", 1680, 38, 63840],
      ["front", 320, 37, 11840],
      ["rear", 0, 73, 0],
      ["baggage", 40, 95, 3800],
      ["fuel", 240, 48, 11520],
    ]);
    expect(s.totalWeightLb).toBe(2280);
    expect(s.totalMomentLbIn).toBe(91000);
    expect(s.cgIn).toBeCloseTo(39.91, 2);
    expect(s.withinLimits).toBe(true);
    expect(s.problems).toEqual([]);
  });

  it("flags too much weight", () => {
    const s = loadSheet({ front: 360, rear: 300, baggage: 60, fuelGal: 50 });
    expect(s.totalWeightLb).toBe(2700);
    expect(s.weightOk).toBe(false);
    expect(s.withinLimits).toBe(false);
    expect(s.problems).toContain("over-weight");
  });

  it("flags a CG behind the aft limit", () => {
    const s = loadSheet({ front: 170, rear: 380, baggage: 120, fuelGal: 5 });
    expect(s.weightOk).toBe(true);
    expect(s.cgIn).toBeGreaterThan(46);
    expect(s.problems).toEqual(["aft-of-limit"]);
  });

  it("flags a CG ahead of the forward limit", () => {
    // A heavy front seat and full fuel with nothing behind: the forward limit at this weight is 39.7 in.
    const s = loadSheet({ front: 440, rear: 0, baggage: 0, fuelGal: 50 });
    expect(s.cgIn).toBeLessThan(forwardLimitAt(s.totalWeightLb));
    expect(s.problems).toEqual(["forward-of-limit"]);
  });

  it("flags too much baggage or fuel, and copes with bad input", () => {
    expect(loadSheet({ baggage: 150 }).problems).toContain("baggage-over-limit");
    expect(loadSheet({ fuelGal: 60 }).problems).toContain("fuel-over-capacity");
    const s = loadSheet({ front: "x", rear: -5, baggage: null });
    expect(s.totalWeightLb).toBe(1680);
    expect(Number.isFinite(s.cgIn)).toBe(true);
  });
});

describe("pressure and density altitude", () => {
  it("adds 1,000 ft for each inch of mercury below 29.92", () => {
    expect(pressureAltitude(2000, 29.92)).toBe(2000);
    expect(pressureAltitude(2000, 29.72)).toBe(2200);
    expect(pressureAltitude(1000, 30.12)).toBe(800);
  });

  it("uses a standard temperature of 15 °C at sea level, falling 2 °C per 1,000 ft", () => {
    expect(isaTempC(0)).toBe(15);
    expect(isaTempC(5000)).toBe(5);
  });

  it("adds about 120 ft for each degree above standard (simplified rule)", () => {
    expect(densityAltitude(0, 15)).toBe(0);
    expect(densityAltitude(5000, 25)).toBe(7400);
    expect(densityAltitude(2000, 1)).toBe(800);
  });
});

describe("windComponents", () => {
  it("splits a wind into headwind and crosswind parts", () => {
    const w = windComponents({ runwayHeadingDeg: 360, windDirDeg: 30, windKt: 20 });
    expect(w.headwindKt).toBeCloseTo(17.3, 1);
    expect(w.crosswindKt).toBeCloseTo(10, 5);
    expect(w.crosswindFrom).toBe("right");
  });

  it("reports a tailwind as a negative headwind and wraps around north", () => {
    const w = windComponents({ runwayHeadingDeg: 90, windDirDeg: 270, windKt: 10 });
    expect(w.headwindKt).toBeCloseTo(-10, 5);
    expect(w.crosswindKt).toBeCloseTo(0, 5);
    const l = windComponents({ runwayHeadingDeg: 10, windDirDeg: 340, windKt: 12 });
    expect(l.crosswindFrom).toBe("left");
    expect(l.crosswindKt).toBeCloseTo(6, 5);
  });
});

describe("takeoff table", () => {
  it("lists ground roll and distance over a 50 ft obstacle at maximum weight", () => {
    expect(TAKEOFF_TABLE.weightLb).toBe(2450);
    expect(TAKEOFF_TABLE.pressureAltitudesFt).toEqual([0, 2000, 4000, 6000, 8000]);
    expect(TAKEOFF_TABLE.tempsC).toEqual([0, 10, 20, 30, 40]);
    for (const row of TAKEOFF_TABLE.rows) {
      expect(row.groundRollFt).toHaveLength(5);
      expect(row.over50FtFt).toHaveLength(5);
      row.groundRollFt.forEach((g, i) => expect(row.over50FtFt[i]).toBeGreaterThan(g));
    }
  });

  it("needs more runway when it is higher or hotter", () => {
    const { rows } = TAKEOFF_TABLE;
    for (let r = 0; r < rows.length; r++) {
      for (let c = 1; c < 5; c++) expect(rows[r].groundRollFt[c]).toBeGreaterThan(rows[r].groundRollFt[c - 1]);
      if (r > 0) expect(rows[r].groundRollFt[0]).toBeGreaterThan(rows[r - 1].groundRollFt[0]);
    }
  });

  it("reads one cell of the table", () => {
    expect(takeoffDistance(4000, 20)).toEqual({
      groundRollFt: TAKEOFF_TABLE.rows[2].groundRollFt[2],
      over50FtFt: TAKEOFF_TABLE.rows[2].over50FtFt[2],
    });
    expect(takeoffDistance(3000, 20)).toBeNull();
  });
});
