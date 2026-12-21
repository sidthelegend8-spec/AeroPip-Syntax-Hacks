// The made-up example airplane used across the Performance and Weight and Balance course: lessons,
// drawings and the Load and Balance Lab all read their numbers from here. It behaves like a typical
// four-seat trainer but is not any real model. Never use these numbers for a real flight.

export const EXAMPLE_NOTICE = "Example airplane. Never use these numbers for a real flight; use your airplane's POH.";

export const EXAMPLE_AIRPLANE = {
  name: "PilotPip example trainer",
  datum: "the front face of the firewall",
  emptyWeightLb: 1680,
  emptyArmIn: 38,
  maxWeightLb: 2450,
  stations: [
    { id: "front", label: "Pilot and front passenger", armIn: 37 },
    { id: "rear", label: "Rear passengers", armIn: 73 },
    { id: "baggage", label: "Baggage", armIn: 95, maxLb: 120 },
  ],
  fuel: { armIn: 48, usableGal: 50, lbPerGal: 6 },
  // CG range: 35.0 in up to 1,950 lb, then the forward limit rises in a straight line to 40.0 in at
  // 2,450 lb. The aft limit is 46.0 in at every weight.
  forwardLimit: { lowWeightLb: 1950, lowArmIn: 35, maxArmIn: 40 },
  aftLimitIn: 46,
  // Envelope corners for drawing, as [armIn, weightLb], clockwise from bottom left.
  envelope: [
    [35, 1500],
    [35, 1950],
    [40, 2450],
    [46, 2450],
    [46, 1500],
  ],
  demonstratedCrosswindKt: 15,
};

const A = EXAMPLE_AIRPLANE;
const round = (n, places = 0) => Math.round(n * 10 ** places) / 10 ** places;
const amount = (v) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0);

/** The forward CG limit in inches aft of the datum at a given weight. */
export function forwardLimitAt(weightLb) {
  const { lowWeightLb, lowArmIn, maxArmIn } = A.forwardLimit;
  if (weightLb <= lowWeightLb) return lowArmIn;
  const share = (Math.min(weightLb, A.maxWeightLb) - lowWeightLb) / (A.maxWeightLb - lowWeightLb);
  return round(lowArmIn + share * (maxArmIn - lowArmIn), 6);
}

/**
 * Weight and balance for a load of { front, rear, baggage } in pounds and fuelGal in gallons.
 * Returns each row's weight, arm and moment, the totals, the CG, and any problems found.
 */
export function loadSheet(load = {}) {
  const fuelGal = amount(load.fuelGal);
  const rows = [
    { id: "empty", label: "Empty airplane", weightLb: A.emptyWeightLb, armIn: A.emptyArmIn },
    ...A.stations.map((s) => ({ id: s.id, label: s.label, weightLb: amount(load[s.id]), armIn: s.armIn })),
    { id: "fuel", label: `Fuel (${fuelGal} gal)`, weightLb: round(fuelGal * A.fuel.lbPerGal, 1), armIn: A.fuel.armIn },
  ].map((r) => ({ ...r, momentLbIn: round(r.weightLb * r.armIn, 1) }));

  const totalWeightLb = round(rows.reduce((sum, r) => sum + r.weightLb, 0), 1);
  const totalMomentLbIn = round(rows.reduce((sum, r) => sum + r.momentLbIn, 0), 1);
  const cgIn = totalMomentLbIn / totalWeightLb;
  const forwardLimitIn = forwardLimitAt(totalWeightLb);

  const problems = [];
  if (totalWeightLb > A.maxWeightLb) problems.push("over-weight");
  if (cgIn < forwardLimitIn) problems.push("forward-of-limit");
  if (cgIn > A.aftLimitIn) problems.push("aft-of-limit");
  const baggage = A.stations.find((s) => s.id === "baggage");
  if (amount(load.baggage) > baggage.maxLb) problems.push("baggage-over-limit");
  if (fuelGal > A.fuel.usableGal) problems.push("fuel-over-capacity");

  return {
    rows,
    totalWeightLb,
    totalMomentLbIn,
    cgIn,
    forwardLimitIn,
    aftLimitIn: A.aftLimitIn,
    weightOk: totalWeightLb <= A.maxWeightLb,
    cgOk: cgIn >= forwardLimitIn && cgIn <= A.aftLimitIn,
    withinLimits: problems.length === 0,
    problems,
  };
}

/** Pressure altitude: field elevation plus 1,000 ft for each inch of mercury below 29.92. */
export function pressureAltitude(elevationFt, altimeterInHg) {
  return Math.round(elevationFt + (29.92 - altimeterInHg) * 1000);
}

/** Standard (ISA) temperature: 15 °C at sea level, falling about 2 °C per 1,000 ft. */
export function isaTempC(pressureAltitudeFt) {
  return 15 - 2 * (pressureAltitudeFt / 1000);
}

/** Density altitude, simplified: about 120 ft for each °C the air is warmer than standard. */
export function densityAltitude(pressureAltitudeFt, oatC) {
  return Math.round(pressureAltitudeFt + 120 * (oatC - isaTempC(pressureAltitudeFt)));
}

/**
 * Splits a wind into the part along the runway (headwind; negative means tailwind) and the part
 * across it. Directions are in degrees; the wind direction is where it blows from.
 */
export function windComponents({ runwayHeadingDeg, windDirDeg, windKt }) {
  const angle = ((((windDirDeg - runwayHeadingDeg) % 360) + 540) % 360) - 180; // -180..180
  const rad = (angle * Math.PI) / 180;
  const across = windKt * Math.sin(rad);
  return {
    angleDeg: angle,
    headwindKt: windKt * Math.cos(rad),
    crosswindKt: Math.abs(across),
    crosswindFrom: across > 0 ? "right" : across < 0 ? "left" : null,
  };
}

/**
 * Example takeoff distances at maximum weight, flaps up, paved level dry runway, no wind.
 * Each row is a pressure altitude; each column a temperature.
 */
export const TAKEOFF_TABLE = {
  weightLb: 2450,
  conditions: "Flaps up, paved, level, dry runway, no wind",
  pressureAltitudesFt: [0, 2000, 4000, 6000, 8000],
  tempsC: [0, 10, 20, 30, 40],
  rows: [
    { pressureAltitudeFt: 0, groundRollFt: [800, 870, 945, 1015, 1090], over50FtFt: [1440, 1565, 1700, 1825, 1960] },
    { pressureAltitudeFt: 2000, groundRollFt: [950, 1035, 1120, 1205, 1295], over50FtFt: [1710, 1865, 2015, 2170, 2330] },
    { pressureAltitudeFt: 4000, groundRollFt: [1130, 1230, 1335, 1435, 1535], over50FtFt: [2035, 2215, 2405, 2585, 2765] },
    { pressureAltitudeFt: 6000, groundRollFt: [1340, 1460, 1585, 1705, 1825], over50FtFt: [2410, 2630, 2855, 3070, 3285] },
    { pressureAltitudeFt: 8000, groundRollFt: [1595, 1740, 1880, 2025, 2170], over50FtFt: [2870, 3130, 3385, 3645, 3905] },
  ],
  notes: [
    "Headwind: decrease distances 10% for each 9 kt.",
    "Tailwind: increase distances 10% for each 2 kt, up to 10 kt.",
    "Dry grass runway: increase ground roll 15%.",
  ],
};

/** One cell of the takeoff table, or null when the altitude or temperature is not a listed value. */
export function takeoffDistance(pressureAltitudeFt, tempC) {
  const row = TAKEOFF_TABLE.rows.find((r) => r.pressureAltitudeFt === pressureAltitudeFt);
  const col = TAKEOFF_TABLE.tempsC.indexOf(tempC);
  if (!row || col < 0) return null;
  return { groundRollFt: row.groundRollFt[col], over50FtFt: row.over50FtFt[col] };
}
