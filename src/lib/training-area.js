// Fictional training area used by the route planner and navigation lessons.
// Coordinates are in nautical miles on a flat grid: x grows east, y grows north, true north is up.
// This is example data for learning, not a real place or a navigation source.

export const TRAINING_AREA = {
  name: "Contrail Training Area",
  widthNm: 170,
  heightNm: 170,
  // Simplified: one constant magnetic variation for the whole area.
  variation: { degrees: 8, direction: "E" },
  aircraft: {
    name: "Example two-seat trainer",
    trueAirspeedKt: 105,
    fuelBurnGph: 8,
    usableFuelGal: 38,
  },
  reserveMinutes: 30, // 14 CFR 91.151 day VFR minimum reserve at normal cruise
};

export const AIRFIELDS = [
  { id: "ALD", name: "Alder Field", x: 20, y: 20, elevationFt: 420 },
  { id: "BCH", name: "Birch Point", x: 80, y: 95, elevationFt: 1150 },
  { id: "CDV", name: "Cedar Valley", x: 130, y: 30, elevationFt: 760 },
  { id: "DNM", name: "Dunmore Regional", x: 60, y: 150, elevationFt: 1890 },
  { id: "EGL", name: "Eagle Lake", x: 150, y: 120, elevationFt: 980 },
  { id: "FHV", name: "Fairhaven", x: 15, y: 100, elevationFt: 210 },
];

// Example winds (direction is where the wind blows FROM, degrees true; speed in knots).
export const EXAMPLE_WINDS = [
  { id: "calm", label: "Calm", from: 0, speed: 0 },
  { id: "w15", label: "270° at 15 kt", from: 270, speed: 15 },
  { id: "n20", label: "360° at 20 kt", from: 360, speed: 20 },
  { id: "s10", label: "180° at 10 kt", from: 180, speed: 10 },
];

export function getAirfield(id) {
  return AIRFIELDS.find((a) => a.id === id) ?? null;
}
