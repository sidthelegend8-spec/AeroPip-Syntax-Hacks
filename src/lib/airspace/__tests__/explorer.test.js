import { describe, expect, it } from "vitest";
import {
  AIRPORTS,
  CLASS_IDS,
  CLASS_INFO,
  LOWEST_GROUND,
  airspaceAt,
  classEFloorAtNm,
  entryRequirements,
  groundAtNm,
  locate,
  nmToX,
  vfrMinimums,
  whereIs,
} from "../explorer";

const at = (nm, alt) => airspaceAt(nmToX(nm), alt);

describe("example scene", () => {
  it("has the stated ground and airport elevations", () => {
    expect(groundAtNm(AIRPORTS.LKZ.nm)).toBe(600);
    expect(groundAtNm(AIRPORTS.GRC.nm)).toBe(800);
    expect(groundAtNm(AIRPORTS.ALD.nm)).toBe(420);
    expect(groundAtNm(AIRPORTS.BCH.nm)).toBe(1150);
    expect(groundAtNm(75)).toBe(1500); // ridge
    expect(groundAtNm(33)).toBe(700); // halfway up the slope
    expect(LOWEST_GROUND).toBe(420);
  });

  it("puts the Class E base 1,200 ft AGL, or 700 ft AGL around Birch Point", () => {
    expect(classEFloorAtNm(30)).toBe(1800);
    expect(classEFloorAtNm(75)).toBe(2700);
    expect(classEFloorAtNm(86)).toBe(1850);
    expect(classEFloorAtNm(81)).toBe(1850); // transition area edge (5 NM) included
    expect(classEFloorAtNm(95)).toBe(2350);
  });

  it("describes every class", () => {
    for (const c of CLASS_IDS) expect(CLASS_INFO[c].description.length).toBeGreaterThan(20);
  });
});

describe("airspaceAt: one point inside each class", () => {
  it.each([
    ["A", 50, 19000],
    ["B", 14, 4000], // Lakeport surface area
    ["B", 20, 3500], // inner shelf
    ["B", 24, 6000], // outer shelf
    ["C", 46, 1500], // Granite City surface area
    ["C", 53, 3000], // shelf
    ["D", 66, 1500],
    ["E", 30, 3500],
    ["E", 86, 2000], // transition area
    ["E", 14, 12000], // above the Class B
    ["G", 30, 1500],
    ["G", 86, 1500], // non-towered airport
    ["G", 53, 1500], // beneath the Class C shelf
    ["G", 20, 1700], // beneath the Class B shelves
    ["E", 20, 2500], // between the Class E base and the Class B shelf
  ])("Class %s at %s NM, %s ft MSL", (cls, nm, alt) => {
    expect(at(nm, alt)).toBe(cls);
  });

  it("raises a point below the ground to the ground", () => {
    const p = locate(nmToX(86), 0);
    expect(p.altitudeFt).toBe(1150);
    expect(p.aglFt).toBe(0);
    expect(p.cls).toBe("G");
  });

  it("names the area and the AGL height", () => {
    const p = locate(nmToX(46), 3000);
    expect(p.area).toContain("Granite City Class C surface area");
    expect(p.aglFt).toBe(2200);
  });
});

describe("airspaceAt: boundaries", () => {
  it("exactly 1,200 ft AGL is still Class G (91.155(e)); one foot higher is Class E", () => {
    expect(at(30, 1800)).toBe("G");
    expect(at(30, 1801)).toBe("E");
    expect(at(95, 2350)).toBe("G");
    expect(at(86, 1850)).toBe("G"); // 700 ft AGL in the transition area
    expect(at(86, 1851)).toBe("E");
  });

  it("10,000 ft MSL is inside Class B (ceiling included); above it is Class E", () => {
    expect(at(14, 10000)).toBe("B");
    expect(at(14, 10100)).toBe("E");
    expect(at(30, 10000)).toBe("E");
  });

  it("18,000 ft MSL is Class A; just below is Class E; above FL600 is Class E", () => {
    expect(at(50, 18000)).toBe("A");
    expect(at(50, 17999)).toBe("E");
    expect(at(50, 60000)).toBe("A");
    expect(at(50, 60100)).toBe("E");
  });

  it("shelf floors belong to the shelf", () => {
    expect(at(20, 3000)).toBe("B");
    expect(at(20, 2999)).toBe("E");
    expect(at(24, 5000)).toBe("B");
    expect(at(24, 4900)).toBe("E");
    expect(at(53, 2000)).toBe("C");
    expect(at(53, 1999)).toBe("G");
  });

  it("Class C and D ceilings are included", () => {
    expect(at(46, 4800)).toBe("C");
    expect(at(46, 4900)).toBe("E");
    expect(at(66, 2900)).toBe("D");
    expect(at(66, 3000)).toBe("E");
  });

  it("lateral edges: 4 NM is the Class B surface area, 12 NM its outer edge", () => {
    expect(at(10, 1000)).toBe("B");
    expect(at(9.9, 1000)).toBe("G");
    expect(at(2, 6000)).toBe("B");
    expect(at(1.9, 6000)).toBe("E");
    expect(at(62, 1000)).toBe("D");
    expect(at(61.9, 1000)).toBe("G");
  });
});

describe("vfrMinimums: every row of the 14 CFR 91.155(a) table", () => {
  const std = { clearOfClouds: false, belowFt: 500, aboveFt: 1000, horizontalFt: 2000, horizontalSm: null };
  const high = { clearOfClouds: false, belowFt: 1000, aboveFt: 1000, horizontalFt: null, horizontalSm: 1 };
  const clear = { clearOfClouds: true, belowFt: null, aboveFt: null, horizontalFt: null, horizontalSm: null };

  it("Class A: not applicable", () => {
    expect(vfrMinimums("A", 20000, 19000).applicable).toBe(false);
  });

  it("Class B: 3 SM, clear of clouds", () => {
    expect(vfrMinimums("B", 4000, 3400)).toMatchObject({ visibilitySm: 3, ...clear });
  });

  it("Class C and D: 3 SM, 500 below, 1,000 above, 2,000 horizontal", () => {
    expect(vfrMinimums("C", 3000, 2200)).toMatchObject({ visibilitySm: 3, ...std });
    expect(vfrMinimums("D", 1500, 1100)).toMatchObject({ visibilitySm: 3, ...std });
  });

  it("Class E below 10,000 ft MSL: 3 SM, 500 / 1,000 / 2,000", () => {
    expect(vfrMinimums("E", 9999, 9000)).toMatchObject({ visibilitySm: 3, ...std });
  });

  it("Class E at or above 10,000 ft MSL: 5 SM, 1,000 / 1,000 / 1 SM", () => {
    expect(vfrMinimums("E", 10000, 9400)).toMatchObject({ visibilitySm: 5, ...high });
    expect(vfrMinimums("E", 15000, 14000)).toMatchObject({ visibilitySm: 5, ...high });
  });

  it("Class G at or below 1,200 ft AGL: day 1 SM clear of clouds, night 3 SM 500 / 1,000 / 2,000", () => {
    expect(vfrMinimums("G", 1800, 1200, false)).toMatchObject({ visibilitySm: 1, ...clear });
    expect(vfrMinimums("G", 1800, 1200, true)).toMatchObject({ visibilitySm: 3, ...std });
    // regardless of MSL altitude
    expect(vfrMinimums("G", 11000, 800, false)).toMatchObject({ visibilitySm: 1, ...clear });
  });

  it("Class G above 1,200 ft AGL and below 10,000 ft MSL: day 1 SM, night 3 SM, both 500 / 1,000 / 2,000", () => {
    expect(vfrMinimums("G", 2500, 1201, false)).toMatchObject({ visibilitySm: 1, ...std });
    expect(vfrMinimums("G", 9999, 5000, true)).toMatchObject({ visibilitySm: 3, ...std });
  });

  it("Class G above 1,200 ft AGL and at or above 10,000 ft MSL: 5 SM, 1,000 / 1,000 / 1 SM, day or night", () => {
    expect(vfrMinimums("G", 10000, 2000, false)).toMatchObject({ visibilitySm: 5, ...high });
    expect(vfrMinimums("G", 10000, 2000, true)).toMatchObject({ visibilitySm: 5, ...high });
  });

  it("names the row it used", () => {
    expect(vfrMinimums("G", 1500, 900, true).row).toMatch(/1,200 ft or less.*night/);
    expect(vfrMinimums("E", 12000, 11000).row).toMatch(/at or above 10,000/);
  });
});

describe("entryRequirements", () => {
  it("Class A is closed to VFR", () => {
    const r = entryRequirements("A");
    expect(r.vfrAllowed).toBe(false);
    expect(r.summary).toMatch(/IFR only/);
  });

  it("Class B needs a clearance, a radio, Mode C and ADS-B Out", () => {
    const r = entryRequirements("B");
    expect(r.items.join(" ")).toMatch(/clearance/);
    expect(r.items.join(" ")).toMatch(/two-way radio/);
    expect(r.items.join(" ")).toMatch(/Mode C/);
    expect(r.items.join(" ")).toMatch(/ADS-B Out/);
  });

  it("Class C needs two-way communication before entering, Mode C and ADS-B Out", () => {
    const r = entryRequirements("C");
    expect(r.items[0]).toMatch(/established before entering/);
    expect(r.items.join(" ")).toMatch(/Mode C/);
    expect(r.items.join(" ")).toMatch(/ADS-B Out/);
    expect(r.items.join(" ")).not.toMatch(/clearance/);
  });

  it("Class D needs two-way communication before entering and no transponder", () => {
    const r = entryRequirements("D");
    expect(r.items.join(" ")).toMatch(/established before entering/);
    expect(r.items.join(" ")).not.toMatch(/Mode C|ADS-B/);
  });

  it("Class E and G need nothing extra for VFR", () => {
    expect(entryRequirements("E").items).toEqual([]);
    expect(entryRequirements("E").notes[0]).toMatch(/10,000 ft MSL.*2,500 ft/);
    expect(entryRequirements("G").items).toEqual([]);
  });

  it("adds point rules: Mode C veil, above Class C, at and above 10,000 ft MSL", () => {
    expect(entryRequirements("G", { x: nmToX(30), altitudeFt: 1500 }).here.join(" ")).toMatch(/Mode C veil/);
    expect(entryRequirements("G", { x: nmToX(53), altitudeFt: 1500 }).here).toEqual([]);
    expect(entryRequirements("E", { x: nmToX(50), altitudeFt: 6000 }).here.join(" ")).toMatch(/Above Granite City/);
    expect(entryRequirements("E", { x: nmToX(90), altitudeFt: 12000 }).here.join(" ")).toMatch(/10,000 ft MSL/);
    expect(entryRequirements("E", { x: nmToX(90), altitudeFt: 9000 }).here).toEqual([]);
    expect(entryRequirements("B", { x: nmToX(14), altitudeFt: 4000 }).here).toEqual([]);
  });

  it("returns null for an unknown class", () => {
    expect(entryRequirements("X")).toBeNull();
    expect(vfrMinimums("X", 0, 0)).toBeNull();
  });
});

describe("whereIs", () => {
  it("names the nearest airport", () => {
    expect(whereIs(nmToX(46))).toBe("over Granite City");
    expect(whereIs(nmToX(20))).toBe("6 NM east of Lakeport International");
    expect(whereIs(nmToX(80))).toBe("6 NM west of Birch Point");
  });
});
