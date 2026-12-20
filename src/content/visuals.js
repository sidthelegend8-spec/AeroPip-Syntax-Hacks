// Registry of diagram visuals that lesson content may reference.
// Each entry documents its props and, for diagrams usable in `identify` questions,
// the clickable target ids. Rendering lives in src/components/diagrams/.

export const VISUALS = {
  airfoil: {
    description: "Cross-section of a wing with relative wind and optional flow lines.",
    props: {
      angleOfAttack: "number, degrees (-4 to 20). Default 4.",
      showFlow: "boolean. Draw airflow streamlines. Default false.",
      showLabels: "boolean. Label the parts. Default false.",
      highlight: "one of the target ids, or omitted.",
    },
    targets: ["leading-edge", "trailing-edge", "chord-line", "upper-camber", "relative-wind"],
  },
  "aircraft-side": {
    description: "Side view of a single-engine high-wing trainer.",
    props: {
      highlight: "target id or 'empennage' (whole tail group), or omitted.",
      showLabels: "boolean. Default false.",
    },
    targets: [
      "powerplant",
      "fuselage",
      "wing",
      "landing-gear",
      "vertical-stabilizer",
      "rudder",
      "horizontal-stabilizer",
      "elevator",
    ],
  },
  "aircraft-top": {
    description: "Top (plan) view of the same trainer showing control surfaces.",
    props: {
      highlight: "target id, or omitted.",
      showLabels: "boolean. Default false.",
      deflect: "optional: 'roll-left' | 'roll-right' | 'pitch-up' | 'pitch-down' to show surfaces deflected.",
    },
    targets: ["wing", "fuselage", "ailerons", "flaps", "horizontal-stabilizer", "elevator", "trim-tab"],
  },
  "four-forces": {
    description: "Side view with lift, weight, thrust and drag arrows.",
    props: {
      highlight: "'lift' | 'weight' | 'thrust' | 'drag', or omitted.",
      state: "'level' | 'climb' | 'descent' | 'accelerating' | 'decelerating'. Default 'level'.",
      showLabels: "boolean. Default true.",
    },
    targets: ["lift", "weight", "thrust", "drag"],
  },
  axes: {
    description: "Three-quarter view with the longitudinal, lateral and vertical axes through the CG.",
    props: {
      highlight: "'longitudinal' | 'lateral' | 'vertical', or omitted.",
      showLabels: "boolean. Default true.",
    },
    targets: ["longitudinal", "lateral", "vertical"],
  },
  "bank-diagram": {
    description: "Rear view of the airplane in a bank, total lift split into vertical and horizontal components.",
    props: {
      bank: "number, degrees (0 to 70). Default 30.",
      showComponents: "boolean. Default true.",
    },
    targets: [],
  },
  "drag-curve": {
    description: "Graph of parasite, induced and total drag against airspeed with L/D max marked.",
    props: {
      highlight: "'parasite' | 'induced' | 'total' | 'ld-max', or omitted.",
    },
    targets: ["parasite", "induced", "total", "ld-max"],
  },
  "instrument-panel": {
    description: "The six basic flight instruments in the standard 'six-pack' layout.",
    props: {
      knots: "number. Default 100.",
      pitch: "number, degrees. Default 0.",
      bank: "number, degrees, positive = right. Default 0.",
      feet: "number. Default 3000.",
      turnRate: "number, -1 to 1 where 1 = standard-rate right. Default 0.",
      ball: "number, -1 to 1 where positive = ball right of center. Default 0.",
      heading: "number, degrees. Default 360.",
      fpm: "number, feet per minute. Default 0.",
      highlight: "target id, or omitted.",
    },
    targets: [
      "airspeed-indicator",
      "attitude-indicator",
      "altimeter",
      "turn-coordinator",
      "heading-indicator",
      "vertical-speed-indicator",
    ],
  },
  "airspeed-indicator": {
    description: "Airspeed indicator for an example trainer: white arc 40-85, green 48-129, yellow 129-163, red line 163 kt.",
    props: { knots: "number, 0 to 200." },
    targets: ["white-arc", "green-arc", "yellow-arc", "red-line"],
  },
  "attitude-indicator": {
    description: "Attitude indicator with sky/ground, pitch ladder and bank scale.",
    props: { pitch: "number, degrees (-20 to 20).", bank: "number, degrees (-60 to 60), positive = right." },
    targets: [],
  },
  altimeter: {
    description: "Three-pointer altimeter (100 ft, 1,000 ft, 10,000 ft hands) with Kollsman window.",
    props: { feet: "number, 0 to 20000.", setting: "number, inHg. Default 29.92." },
    targets: [],
  },
  "turn-coordinator": {
    description: "Turn coordinator with miniature airplane and inclinometer ball.",
    props: {
      turnRate: "number, -1 to 1 where 1 = standard-rate right turn.",
      ball: "number, -1 to 1 where positive = ball deflected right.",
    },
    targets: [],
  },
  "heading-indicator": {
    description: "Heading indicator (directional gyro) card.",
    props: { heading: "number, degrees." },
    targets: [],
  },
  "vertical-speed-indicator": {
    description: "Vertical speed indicator in hundreds of feet per minute (range ±2,000).",
    props: { fpm: "number, -2000 to 2000." },
    targets: [],
  },
  "compass-rose": {
    description: "Compass rose with cardinal/intercardinal labels; optional heading pointer and course line.",
    props: {
      heading: "number, degrees. Draws the aircraft nose pointer. Optional.",
      course: "number, degrees. Draws a dashed course line. Optional.",
      windFrom: "number, degrees. Draws a wind arrow blowing FROM this direction. Optional.",
    },
    targets: [],
  },
  "globe-grid": {
    description: "Globe with parallels and meridians; optional marked position.",
    props: {
      mark: "optional { lat: number, lon: number } (degrees, N and E positive).",
      emphasis: "'latitude' | 'longitude' | 'both'. Default 'both'.",
    },
    targets: ["equator", "prime-meridian", "parallel", "meridian"],
  },
  "chart-excerpt": {
    description:
      "Stylized, fictional sectional-chart excerpt. Uses the site palette, not real chart colors, and labels itself as an illustration.",
    props: {
      highlight: "target id, or omitted.",
      showLegend: "boolean. Default false.",
    },
    targets: ["airport-towered", "airport-nontowered", "vor", "obstacle", "mef"],
  },
  "wind-triangle": {
    description: "Wind triangle: true course, heading/airspeed vector, wind vector and resulting track.",
    props: {
      course: "number, degrees true. Default 90.",
      tas: "number, knots. Default 105.",
      windFrom: "number, degrees true. Default 360.",
      windSpeed: "number, knots. Default 20.",
    },
    targets: ["course-line", "heading-vector", "wind-vector"],
  },
  "surface-analysis": {
    description:
      "Fictional surface weather map of the Contrail training area: a high-pressure center (H) and a low-pressure center (L) with curved isobars, a cold front and a warm front running from the low, and small wind arrows showing clockwise outflow around the high and counterclockwise inflow around the low. Cold front drawn in the site's sky blue with triangles, warm front in the alert red with half circles, both pointing the way the front moves. Labelled 'Example data, not live weather'.",
    props: {
      highlight: "target id, or omitted.",
      showLabels: "boolean. Names for the fronts, isobars and pressure centers. Default true. Set false for identify questions.",
      showWind: "boolean. Wind arrows around the high and low. Default true.",
    },
    // Markers are numbered in this order.
    targets: ["low", "warm-front", "isobars", "high", "cold-front"],
  },
  "front-cross-section": {
    description:
      "Side view through a front, not to scale. type 'cold': a steep wedge of cold air pushing under warm air, which is lifted quickly into tall cumulus and cumulonimbus clouds with showers near the front. type 'warm': warm air sliding up over a long, gentle wedge of cold air, with layered clouds (cirrus far ahead, then altostratus and nimbostratus) and steady precipitation spread over a wide area ahead of the front. An arrow shows which way the front moves.",
    props: {
      type: "'cold' | 'warm'. Default 'cold'.",
      highlight: "target id, or omitted.",
      showLabels: "boolean. Default true.",
    },
    targets: ["warm-air", "frontal-surface", "precipitation", "cold-air", "clouds"],
  },
  "cloud-types": {
    description:
      "The cloud families by height on one picture: high clouds (cirrus, cirrostratus) above about 20,000 ft, middle clouds (altocumulus, altostratus) from about 6,500 to 20,000 ft, low clouds (stratus, stratocumulus) below about 6,500 ft, and clouds with vertical development (cumulus and a towering cumulonimbus with an anvil top). A height scale on the side gives rough mid-latitude heights above the ground. Uses the site palette.",
    props: {
      highlight: "target id, or omitted.",
      showLabels: "boolean. Cloud names. Default true. Set false for identify questions.",
      showHeights: "boolean. The height scale. Default true.",
    },
    // Markers are numbered in this order.
    targets: ["stratus", "cirrus", "altostratus", "cumulonimbus", "altocumulus", "cumulus"],
  },
  "cg-envelope": {
    description:
      "Center of gravity envelope of Contrail's made-up example trainer (src/lib/performance/example-airplane.js): CG in inches aft of the datum across the bottom (about 34 to 47 in), weight in pounds up the side (1,500 to 2,500 lb). The allowed area is shaded: forward limit 35.0 in up to 1,950 lb then sloping to 40.0 in at 2,450 lb, aft limit 46.0 in, maximum weight 2,450 lb. Optional plotted loading points, joined by a line when there are two (for example takeoff and landing). Labelled 'Example airplane. Never use these numbers for a real flight; use your airplane's POH.'",
    props: {
      points: "array of { label, cgIn, weightLb }, 0 to 3 points, plotted in order and joined by a line. Default []. Points outside the envelope are drawn in the alert color.",
      highlight: "target id, or omitted.",
      showLabels: "boolean. Names on the limits and the envelope. Default true. Set false for identify questions.",
    },
    // Markers are numbered in this order.
    targets: ["aft-limit", "envelope", "forward-limit", "max-weight"],
  },
  "wind-components": {
    description:
      "Top view of a runway with a wind arrow at an angle to it, split into its two parts: a headwind (or tailwind) along the runway and a crosswind across it, drawn as a right triangle. With showValues the wind, the angle between wind and runway, and both components are printed, worked out with windComponents() from src/lib/performance/example-airplane.js.",
    props: {
      runwayHeadingDeg: "number, magnetic heading of the runway. Default 360 (runway 36). The runway number is drawn from it.",
      windDirDeg: "number, where the wind blows from, degrees magnetic. Default 30.",
      windKt: "number, wind speed in knots. Default 20.",
      showValues: "boolean. Print the wind, angle and component speeds. Default true. Set false when a question asks for them.",
      highlight: "target id, or omitted.",
      showLabels: "boolean. Names on the parts. Default true. Set false for identify questions.",
    },
    targets: ["crosswind", "wind", "headwind", "runway"],
  },
  "takeoff-table": {
    description:
      "Example takeoff distance table for the made-up example trainer at 2,450 lb (TAKEOFF_TABLE in src/lib/performance/example-airplane.js): pressure altitudes 0 to 8,000 ft down the side, temperatures 0 to 40 °C across the top, and for each cell the ground roll and the total distance to clear a 50 ft obstacle, plus the correction notes for wind and grass. Labelled 'Example airplane. Never use these numbers for a real flight; use your airplane's POH.'",
    props: {
      highlightCell: "{ pressureAltitudeFt, tempC } using listed values, or omitted. Rings that cell and lightly tints its row and column.",
      showNotes: "boolean. The wind and grass correction notes under the table. Default true.",
      highlight: "target id, or omitted.",
      showLabels: "boolean. Names on the table parts. Default true. Set false for identify questions.",
    },
    targets: ["temperature", "over-50-ft", "pressure-altitude", "ground-roll", "notes"],
  },
  "airspace-profile": {
    description:
      "Side-view cross-section of the airspace classes, not to scale: Class B, C and D around three airports, Class E above them, Class G beneath, Class A from 18,000 ft MSL. Uses the site palette and labels itself as an illustration.",
    props: {
      highlight: "target id, or omitted.",
      showLabels: "boolean. Class letters on each area. Default true. Set false for identify questions.",
      showAltitudes: "boolean. Altitude figures such as 18,000 MSL, 1,200 AGL and 700 AGL. Default true.",
      aircraft: "optional { x: number 0 to 1 across the drawing, altitudeFt: number, feet MSL } draws an airplane marker (used by the Airspace Explorer).",
    },
    // Markers are numbered in this order.
    targets: ["class-c", "class-e", "class-g", "class-b", "class-a", "class-d"],
  },
  "airspace-chart": {
    description:
      "Stylized, fictional sectional excerpt with airspace boundaries. Lakeport International (LKZ) Class B with shelves labeled 100/SFC, 100/30 and 100/50; Granite City (GRC) Class C labeled 48/SFC and 48/20; Alder Field (ALD) Class D with ceiling [29]; Fairhaven (FHV) Class E surface area; Birch Point (BCH) inside a 700 ft Class E transition area; restricted area R-1001; Kestrel MOA. Uses line styles and the site palette, not real chart colors.",
    props: {
      highlight: "target id, or omitted.",
      showLegend: "boolean. Default false.",
      showLabels: "boolean. Altitude figures and area names. Default true.",
    },
    // Markers are numbered in this order.
    targets: ["class-c", "restricted-area", "class-e-700", "class-b", "moa", "class-d", "class-e-surface"],
  },
  "runway-markings": {
    description:
      "Top view of a runway end with a displaced threshold, threshold markings, runway number, touchdown zone and aiming point markings, a dashed centerline, and a taxiway joining from the side with yellow hold-short markings.",
    props: {
      highlight: "target id, or omitted.",
      showLabels: "boolean. Default false.",
      runwayNumber: "string, the number painted on the runway. Default '27'.",
    },
    targets: ["displaced-threshold", "threshold", "runway-number", "touchdown-zone", "aiming-point", "centerline", "hold-short"],
  },
  "airport-signs": {
    description:
      "Six standard airport signs in their real colors: runway holding position '4-22' and no entry (white on red), taxiway location 'B' (yellow on black, yellow border), direction '← C' and destination 'RAMP →' (black on yellow), and runway distance remaining '3' (white on black).",
    props: {
      highlight: "target id, or omitted.",
      showLabels: "boolean. A caption under each sign. Default false.",
    },
    targets: ["holding-position", "no-entry", "location", "direction", "destination", "distance-remaining"],
  },
  "traffic-pattern": {
    description:
      "Top view of a single runway with a standard rectangular traffic pattern: departure (upwind), crosswind, downwind, base and final legs, plus the 45 degree entry to downwind. Left traffic unless direction is 'right'.",
    props: {
      highlight: "target id, or omitted.",
      showLabels: "boolean. Leg names. Default true. Set false for identify questions.",
      direction: "'left' | 'right'. Default 'left'.",
    },
    targets: ["departure", "crosswind", "downwind", "base", "final", "entry-45"],
  },
  "route-map": {
    description: "Map of the fictional Contrail training area (see src/lib/training-area.js).",
    props: {
      from: "airfield id, optional.",
      to: "airfield id, optional.",
    },
    targets: [],
  },
};

export const VISUAL_NAMES = Object.keys(VISUALS);

export function targetsFor(name) {
  return VISUALS[name]?.targets ?? [];
}
