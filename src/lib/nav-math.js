// Simplified flight-planning math for learning. Flat-grid coordinates in nautical miles
// (x east, y north), directions in degrees true unless stated, wind given as the direction it
// blows FROM. Not a navigation source.

const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;

export function normalize360(d) {
  return ((d % 360) + 360) % 360;
}

export function courseAndDistance(from, to) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  return { distanceNm: Math.hypot(dx, dy), trueCourse: normalize360(deg(Math.atan2(dx, dy))) };
}

/** Wind triangle: wind correction angle (positive = right), true heading and groundspeed. */
export function windCorrection({ trueCourse, tas, windFrom, windSpeed }) {
  if (!windSpeed) return { wca: 0, trueHeading: normalize360(trueCourse), groundspeed: tas, headwind: 0, crosswind: 0, valid: true };
  const angle = rad(windFrom - trueCourse);
  const crosswind = windSpeed * Math.sin(angle); // positive = from the right
  const headwind = windSpeed * Math.cos(angle); // positive = headwind
  const ratio = crosswind / tas;
  if (Math.abs(ratio) >= 1) return { wca: NaN, trueHeading: NaN, groundspeed: NaN, headwind, crosswind, valid: false };
  const wcaRad = Math.asin(ratio);
  const wca = deg(wcaRad);
  return {
    wca: Math.abs(wca) < 1e-9 ? 0 : wca,
    trueHeading: normalize360(trueCourse + wca),
    groundspeed: tas * Math.cos(wcaRad) - headwind,
    headwind,
    crosswind,
    valid: true,
  };
}

/** True to magnetic: subtract east variation, add west ("east is least, west is best"). */
export function toMagnetic(trueDeg, { degrees, direction }) {
  return normalize360(trueDeg + (direction === "E" ? -degrees : degrees));
}

export function eteMinutes(distanceNm, groundspeedKt) {
  return (distanceNm / groundspeedKt) * 60;
}

export function fuelGallons(minutes, gph) {
  return (minutes / 60) * gph;
}

/** Three-digit course text. 0 is written as 360 by convention. */
export function formatCourse(d) {
  const rounded = Math.round(normalize360(d)) % 360;
  return `${String(rounded === 0 ? 360 : rounded).padStart(3, "0")}°`;
}

export function planLeg({ from, to, tas, wind, variation, fuelBurnGph, reserveMinutes }) {
  const { distanceNm, trueCourse } = courseAndDistance(from, to);
  const w = windCorrection({ trueCourse, tas, windFrom: wind.from, windSpeed: wind.speed });
  const magneticCourse = toMagnetic(trueCourse, variation);
  const magneticHeading = toMagnetic(w.trueHeading, variation);
  const ete = eteMinutes(distanceNm, w.groundspeed);
  const tripFuel = fuelGallons(ete, fuelBurnGph);
  const reserveFuel = fuelGallons(reserveMinutes, fuelBurnGph);
  return {
    distanceNm,
    trueCourse,
    magneticCourse,
    ...w,
    magneticHeading,
    eteMinutes: ete,
    tripFuel,
    reserveFuel,
    totalFuel: tripFuel + reserveFuel,
  };
}
