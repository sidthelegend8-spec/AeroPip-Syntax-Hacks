import { describe, expect, it } from "vitest";
import { FORCES_REFERENCE, forcesFor } from "../forces-model";

describe("forcesFor", () => {
  it("is balanced at the reference cruise setting", () => {
    expect(forcesFor(FORCES_REFERENCE)).toMatchObject({ speedTrend: "steady", pathTrend: "level", stalled: false });
  });

  it("speeds up with more power and slows with less", () => {
    expect(forcesFor({ power: 85, angleOfAttack: 5 }).speedTrend).toBe("accelerating");
    expect(forcesFor({ power: 30, angleOfAttack: 5 }).speedTrend).toBe("decelerating");
  });

  it("climbs and slows when the angle of attack increases at the same power", () => {
    expect(forcesFor({ power: 55, angleOfAttack: 7 })).toMatchObject({ pathTrend: "climbing", speedTrend: "decelerating" });
  });

  it("descends and speeds up when the angle of attack decreases", () => {
    expect(forcesFor({ power: 55, angleOfAttack: 3 })).toMatchObject({ pathTrend: "descending", speedTrend: "accelerating" });
  });

  it("stalls at the critical angle of attack, losing lift", () => {
    const s = forcesFor({ power: 55, angleOfAttack: 16 });
    expect(s.stalled).toBe(true);
    expect(s.lift).toBeLessThan(forcesFor({ power: 55, angleOfAttack: 15 }).lift);
    expect(forcesFor({ power: 55, angleOfAttack: 14 }).nearCritical).toBe(true);
  });
});
