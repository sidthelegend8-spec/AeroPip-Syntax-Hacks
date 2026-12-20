// Airspace Explorer: a fixed, fictional example area seen from the side, and pure functions that say
// which class of airspace a point is in, what a VFR pilot needs to enter it, and the VFR weather
// minimums there. The airspace-profile diagram draws its shapes from these same constants.
//
// Sources (checked December 2026):
//   14 CFR 91.155 Basic VFR weather minimums   https://www.ecfr.gov/current/title-14/section-91.155
//   14 CFR 91.129, 91.130, 91.131, 91.135      (Class D, C, B, A operating rules)
//   14 CFR 91.215 transponder, 91.225 ADS-B Out
//   AIM chapter 3 section 2 (airspace classes)  https://www.faa.gov/air_traffic/publications/atpubs/aim_html/
//
// The scene is a straight 100 NM line from west (x = 0) to east (x = 1). Altitudes are feet MSL.
// Ground elevation (feet MSL) along the line, linear between points:
//   0-31 NM 600 ft (Lakeport), rising to 800 ft at 35 NM (Granite City plateau to 57 NM),
//   falling to 420 ft at 60 NM (Alder Field valley to 70 NM), a 1,500 ft ridge at 75 NM,
//   then 1,150 ft from 80 NM to the east edge (Birch Point).
// Each airspace footprint sits on flat ground, so AGL and MSL figures stay exact.
//
// Boundary rules used here:
//   - A floor belongs to the airspace above it (at 3,000 ft MSL you are in a Class B shelf whose floor is 3,000).
//   - Exception: at the base of Class E you are in the airspace below it (14 CFR 91.155(e)).
//   - Class B, C and D ceilings are included ("up to and including"); Class E stops below 18,000 ft MSL;
//     Class A runs from 18,000 ft MSL up to and including FL600; above FL600 is Class E.

export const WIDTH_NM = 100;
export const CLASS_A_FLOOR = 18000;
export const CLASS_A_CEILING = 60000; // FL600
export const TEN_THOUSAND = 10000;

/** Ground elevation profile: [nm from west edge, feet MSL]. */
export const TERRAIN = [
  [0, 600],
  [31, 600],
  [35, 800],
  [57, 800],
  [60, 420],
  [70, 420],
  [75, 1500],
  [80, 1150],
  [100, 1150],
];

export const AIRPORTS = {
  LKZ: { id: "LKZ", name: "Lakeport International", short: "Lakeport", nm: 14, elevationFt: 600, towered: true },
  GRC: { id: "GRC", name: "Granite City", short: "Granite City", nm: 46, elevationFt: 800, towered: true },
  ALD: { id: "ALD", name: "Alder Field", short: "Alder Field", nm: 66, elevationFt: 420, towered: true },
  BCH: { id: "BCH", name: "Birch Point", short: "Birch Point", nm: 86, elevationFt: 1150, towered: false },
};

/**
 * Class B, C and D areas. Each part covers inner < |distance from the airport| <= outer (the innermost
 * part includes 0) from `floor` (feet MSL, or "SFC") up to and including `ceiling` (feet MSL).
 */
export const CONTROLLED_AREAS = [
  {
    cls: "B",
    airport: "LKZ",
    parts: [
      { name: "surface area", inner: 0, outer: 4, floor: "SFC", ceiling: 10000 },
      { name: "inner shelf", inner: 4, outer: 8, floor: 3000, ceiling: 10000 },
      { name: "outer shelf", inner: 8, outer: 12, floor: 5000, ceiling: 10000 },
    ],
  },
  {
    cls: "C",
    airport: "GRC",
    // 4,000 ft above the 800 ft airport = 4,800 MSL; shelf floor 1,200 ft above the airport = 2,000 MSL.
    parts: [
      { name: "surface area", inner: 0, outer: 5, floor: "SFC", ceiling: 4800 },
      { name: "shelf", inner: 5, outer: 10, floor: 2000, ceiling: 4800 },
    ],
  },
  {
    cls: "D",
    airport: "ALD",
    // about 2,500 ft above the 420 ft airport = 2,900 MSL, charted [29].
    parts: [{ name: "surface area", inner: 0, outer: 4, floor: "SFC", ceiling: 2900 }],
  },
];

/** Class E transition area around Birch Point: Class E from 700 ft AGL instead of 1,200 ft AGL. */
export const TRANSITION_AREA = { airport: "BCH", radius: 5, floorAgl: 700 };
export const CLASS_E_FLOOR_AGL = 1200;

/** Mode C veil: within 30 NM of the Class B primary airport, surface to 10,000 ft MSL. */
export const MODE_C_VEIL = { airport: "LKZ", radius: 30, ceiling: 10000 };

export const CLASS_IDS = ["A", "B", "C", "D", "E", "G"];

export const CLASS_INFO = {
  A: {
    name: "Class A",
    description: "High-altitude airspace from 18,000 ft MSL up to and including FL600, used mostly by airliners and jets. Everyone flies under instrument flight rules.",
  },
  B: {
    name: "Class B",
    description: "Airspace around the busiest airports, shaped like an upside-down wedding cake: a surface area in the middle and shelves that step higher farther out. ATC separates every aircraft inside it.",
  },
  C: {
    name: "Class C",
    description: "Airspace around busy airports with a control tower and radar approach control: a 5 NM core from the surface and a 10 NM shelf above 1,200 ft AGL, both up to 4,000 ft above the airport.",
  },
  D: {
    name: "Class D",
    description: "Airspace around an airport with an operating control tower, usually from the surface to 2,500 ft above the airport.",
  },
  E: {
    name: "Class E",
    description: "Controlled airspace that is not Class A, B, C or D. Here it starts 1,200 ft above the ground (700 ft around Birch Point) and goes up to, but not including, 18,000 ft MSL.",
  },
  G: {
    name: "Class G",
    description: "Uncontrolled airspace. It runs from the surface up to the base of the Class E airspace above it. ATC does not control traffic here.",
  },
};

const clampNum = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export const nmToX = (nm) => nm / WIDTH_NM;
export const xToNm = (x) => clampNum(Number.isFinite(x) ? x : 0, 0, 1) * WIDTH_NM;

/** Ground elevation in feet MSL at a distance in NM from the west edge. */
export function groundAtNm(nm) {
  const n = clampNum(nm, 0, WIDTH_NM);
  for (let i = 1; i < TERRAIN.length; i++) {
    const [x1, e1] = TERRAIN[i - 1];
    const [x2, e2] = TERRAIN[i];
    if (n <= x2) return e1 + ((e2 - e1) * (n - x1)) / (x2 - x1);
  }
  return TERRAIN[TERRAIN.length - 1][1];
}

/** Ground elevation in feet MSL at position x (0 to 1). */
export const groundAt = (x) => groundAtNm(xToNm(x));

/** Lowest ground in the scene, the bottom of the altitude slider. */
export const LOWEST_GROUND = Math.min(...TERRAIN.map(([, e]) => e));

export function inTransitionArea(nm) {
  return Math.abs(nm - AIRPORTS[TRANSITION_AREA.airport].nm) <= TRANSITION_AREA.radius;
}

/** Base of Class E (feet MSL) at a distance in NM. Being exactly at this altitude counts as below it. */
export function classEFloorAtNm(nm) {
  return groundAtNm(nm) + (inTransitionArea(nm) ? TRANSITION_AREA.floorAgl : CLASS_E_FLOOR_AGL);
}

function partAt(nm, altitudeFt) {
  for (const area of CONTROLLED_AREAS) {
    const d = Math.abs(nm - AIRPORTS[area.airport].nm);
    for (const p of area.parts) {
      const inside = (p.inner === 0 ? d >= 0 : d > p.inner) && d <= p.outer;
      if (!inside) continue;
      const floor = p.floor === "SFC" ? -Infinity : p.floor;
      if (altitudeFt >= floor && altitudeFt <= p.ceiling) return { area, part: p };
    }
  }
  return null;
}

const fmt = (n) => Math.round(n).toLocaleString("en-US");

/**
 * Everything about one point: class, which area it belongs to, ground and AGL.
 * x is 0 to 1 across the drawing, altitudeFt is feet MSL (raised to the ground if below it).
 */
export function locate(x, altitudeFt) {
  const nm = xToNm(x);
  const groundFt = groundAtNm(nm);
  const altitude = Math.max(Number.isFinite(altitudeFt) ? altitudeFt : groundFt, groundFt);
  const aglFt = altitude - groundFt;
  const base = { nm, groundFt, altitudeFt: altitude, aglFt };

  if (altitude > CLASS_A_CEILING) return { ...base, cls: "E", area: "Class E above FL600" };
  if (altitude >= CLASS_A_FLOOR) return { ...base, cls: "A", area: "Class A, 18,000 ft MSL to FL600" };

  const hit = partAt(nm, altitude);
  if (hit) {
    const { area, part } = hit;
    const ap = AIRPORTS[area.airport];
    const floorText = part.floor === "SFC" ? "surface" : `${fmt(part.floor)} ft MSL`;
    return {
      ...base,
      cls: area.cls,
      airport: ap.id,
      part: part.name,
      area: `${ap.name} Class ${area.cls} ${part.name}, ${floorText} to ${fmt(part.ceiling)} ft MSL`,
    };
  }

  const eFloor = classEFloorAtNm(nm);
  if (altitude > eFloor) {
    const ta = inTransitionArea(nm);
    return {
      ...base,
      cls: "E",
      area: ta
        ? `Class E transition area around Birch Point, from ${fmt(eFloor)} ft MSL (700 ft AGL)`
        : `Class E from 1,200 ft AGL (${fmt(eFloor)} ft MSL here) up to 18,000 ft MSL`,
    };
  }
  return { ...base, cls: "G", area: `Class G from the surface up to the Class E base at ${fmt(eFloor)} ft MSL` };
}

/** Class letter ("A", "B", "C", "D", "E" or "G") at position x (0 to 1) and altitude in feet MSL. */
export function airspaceAt(x, altitudeFt) {
  return locate(x, altitudeFt).cls;
}

const TRANSPONDER = "A transponder with altitude reporting (Mode C)";
const ADSB = "ADS-B Out";

/**
 * What a VFR pilot needs to enter a class. `items` are the class requirements, `notes` general
 * reminders, and `here` (only when a point { x, altitudeFt } is given) extra equipment rules that
 * apply at that exact point (Mode C veil, above a Class C, at and above 10,000 ft MSL).
 */
export function entryRequirements(cls, point) {
  let r;
  switch (cls) {
    case "A":
      r = {
        vfrAllowed: false,
        summary: "Not open to VFR flights. Class A is IFR only.",
        items: ["An IFR flight plan and ATC clearance, flown by an instrument-rated pilot", "A two-way radio", TRANSPONDER, ADSB],
        notes: ["14 CFR 91.135 and AIM 3-2-2."],
      };
      break;
    case "B":
      r = {
        vfrAllowed: true,
        summary: "An ATC clearance before you enter.",
        items: ['An ATC clearance: you must hear "cleared into the Class Bravo airspace"', "A two-way radio", TRANSPONDER, ADSB],
        notes: ["The pilot needs at least a private pilot certificate, or a student, sport or recreational pilot certificate with the required instructor endorsement (14 CFR 91.131)."],
      };
      break;
    case "C":
      r = {
        vfrAllowed: true,
        summary: "Two-way radio communication with ATC established before you enter.",
        items: ["Two-way radio communication with ATC established before entering", TRANSPONDER, ADSB],
        notes: ['Communication counts as established when ATC answers with your call sign, even "N123AB, standby". "Aircraft calling, standby" does not count (AIM 3-2-4).'],
      };
      break;
    case "D":
      r = {
        vfrAllowed: true,
        summary: "Two-way radio communication with the tower established before you enter.",
        items: ["Two-way radio communication with the control tower established before entering", "A two-way radio"],
        notes: ["As with Class C, the tower must answer using your call sign (14 CFR 91.129, AIM 3-2-5)."],
      };
      break;
    case "E":
      r = {
        vfrAllowed: true,
        summary: "Nothing extra for VFR.",
        items: [],
        notes: ["A Mode C transponder and ADS-B Out are required at and above 10,000 ft MSL, except at or below 2,500 ft above the surface (14 CFR 91.215, 91.225)."],
      };
      break;
    case "G":
      r = { vfrAllowed: true, summary: "Nothing extra for VFR.", items: [], notes: ["No ATC contact or special equipment is required, though a radio call on the airport's frequency is good practice."] };
      break;
    default:
      return null;
  }
  return { ...r, here: point ? equipmentHere(cls, point) : [] };
}

/** Transponder and ADS-B rules that apply at a point outside Class A and B (which already need both). */
export function equipmentHere(cls, { x, altitudeFt }) {
  if (cls === "A" || cls === "B") return [];
  const { nm, altitudeFt: alt, aglFt } = locate(x, altitudeFt);
  const out = [];
  const veil = AIRPORTS[MODE_C_VEIL.airport];
  if (Math.abs(nm - veil.nm) <= MODE_C_VEIL.radius && alt <= MODE_C_VEIL.ceiling && cls !== "C") {
    out.push(
      `You are within 30 NM of ${veil.name}, inside its Mode C veil: a Mode C transponder and ADS-B Out are required from the surface to 10,000 ft MSL (14 CFR 91.215(b)(2), 91.225(d)(2)).`,
    );
  }
  for (const area of CONTROLLED_AREAS.filter((a) => a.cls === "C")) {
    const ap = AIRPORTS[area.airport];
    const outer = Math.max(...area.parts.map((p) => p.outer));
    const ceiling = Math.max(...area.parts.map((p) => p.ceiling));
    if (Math.abs(nm - ap.nm) <= outer && alt > ceiling && alt <= TEN_THOUSAND) {
      out.push(`Above ${ap.name}'s Class C and within its outer edge, up to 10,000 ft MSL, a Mode C transponder and ADS-B Out are required (14 CFR 91.215(b)(4), 91.225(d)(3)).`);
    }
  }
  if (alt >= TEN_THOUSAND && aglFt > 2500) {
    out.push("At and above 10,000 ft MSL and more than 2,500 ft above the surface, a Mode C transponder and ADS-B Out are required (14 CFR 91.215(b)(5), 91.225(d)(4)).");
  }
  return out;
}

const STANDARD = { clearOfClouds: false, belowFt: 500, aboveFt: 1000, horizontalFt: 2000, horizontalSm: null };
const HIGH = { clearOfClouds: false, belowFt: 1000, aboveFt: 1000, horizontalFt: null, horizontalSm: 1 };
const CLEAR = { clearOfClouds: true, belowFt: null, aboveFt: null, horizontalFt: null, horizontalSm: null };

/**
 * Basic VFR weather minimums, 14 CFR 91.155(a), for airplanes. Returns flight visibility in statute
 * miles and distance from clouds; `row` names the table row used. 91.155(b) exceptions are not modeled.
 */
export function vfrMinimums(cls, altitudeMsl, altitudeAgl, night = false) {
  switch (cls) {
    case "A":
      return { applicable: false, row: "Class A: not applicable (IFR only)", visibilitySm: null, ...CLEAR, clearOfClouds: false };
    case "B":
      return { applicable: true, row: "Class B", visibilitySm: 3, ...CLEAR };
    case "C":
      return { applicable: true, row: "Class C", visibilitySm: 3, ...STANDARD };
    case "D":
      return { applicable: true, row: "Class D", visibilitySm: 3, ...STANDARD };
    case "E":
      return altitudeMsl < TEN_THOUSAND
        ? { applicable: true, row: "Class E, below 10,000 ft MSL", visibilitySm: 3, ...STANDARD }
        : { applicable: true, row: "Class E, at or above 10,000 ft MSL", visibilitySm: 5, ...HIGH };
    case "G":
      if (altitudeAgl <= 1200) {
        return night
          ? { applicable: true, row: "Class G, 1,200 ft or less above the surface, night", visibilitySm: 3, ...STANDARD }
          : { applicable: true, row: "Class G, 1,200 ft or less above the surface, day", visibilitySm: 1, ...CLEAR };
      }
      if (altitudeMsl < TEN_THOUSAND) {
        return night
          ? { applicable: true, row: "Class G, more than 1,200 ft above the surface and below 10,000 ft MSL, night", visibilitySm: 3, ...STANDARD }
          : { applicable: true, row: "Class G, more than 1,200 ft above the surface and below 10,000 ft MSL, day", visibilitySm: 1, ...STANDARD };
      }
      return { applicable: true, row: "Class G, more than 1,200 ft above the surface and at or above 10,000 ft MSL", visibilitySm: 5, ...HIGH };
    default:
      return null;
  }
}

/** Nearest landmark, for slider value text: "over Granite City" or "6 NM east of Lakeport International". */
export function whereIs(x) {
  const nm = xToNm(x);
  let best = null;
  for (const ap of Object.values(AIRPORTS)) {
    const d = nm - ap.nm;
    if (!best || Math.abs(d) < Math.abs(best.d)) best = { ap, d };
  }
  const dist = Math.round(Math.abs(best.d));
  if (dist < 1) return `over ${best.ap.name}`;
  return `${dist} NM ${best.d > 0 ? "east" : "west"} of ${best.ap.name}`;
}
