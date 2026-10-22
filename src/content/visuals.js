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
      "Stylised, fictional sectional-chart excerpt. Uses the site palette, not real chart colours, and labels itself as an illustration.",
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
