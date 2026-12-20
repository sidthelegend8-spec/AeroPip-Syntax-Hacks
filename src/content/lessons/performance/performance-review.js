import { ACS_PRIVATE, PHAK, WBH, cfr14 } from "../../references";

const NOTICE = "Example airplane. Never use these numbers for a real flight; use your airplane's POH.";

const lesson = {
  id: "performance-review",
  subjectId: "performance",
  order: 10,
  title: "Performance and Weight and Balance Review",
  summary: "Test yourself on everything in Performance and Weight and Balance.",
  objective:
    "Recall and apply the key ideas of the course: loading the airplane within its weight and CG limits, density altitude, takeoff tables, wind components, climb speeds and the preflight go or no-go decision.",
  estimatedMinutes: 14,
  isReview: true,
  concepts: [],
  references: [
    { ...WBH, section: "Chapter 1: Weight and Balance Control; Chapter 2: Weight and Balance Theory and Documentation" },
    { ...PHAK, section: "Chapter 10: Weight and Balance; Chapter 11: Aircraft Performance" },
    cfr14("91.103", "Preflight action"),
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task F: Performance and Limitations" },
  ],
  steps: [
    {
      type: "concept",
      id: "how-this-review-works",
      title: "How this review works",
      body: [
        "This review mixes questions from every lesson in Performance and Weight and Balance. Many of them are numeric problems, so keep a calculator or some scrap paper handy.",
        "The questions start easy and get harder as you go. Read each explanation, even when you get the answer right.",
      ],
      callouts: [
        {
          kind: "note",
          text: `Every number in this review comes from Contrail's made-up example trainer. ${NOTICE}`,
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf10-aft-cg",
        format: "multiple-choice",
        conceptIds: ["aft-cg-effects"],
        prompt: "What is the main danger of loading an airplane with its center of gravity behind the aft limit?",
        options: [
          { id: "unstable", text: "It becomes less stable, and recovering from a stall or spin can be hard or impossible" },
          {
            id: "nose-heavy",
            text: "It becomes nose heavy, so it needs a longer takeoff roll to lift the nose",
            feedback: "A nose-heavy airplane is the problem with a CG too far forward, not too far aft.",
          },
          {
            id: "nothing",
            text: "Nothing changes as long as the total weight is under the maximum",
            feedback: "Weight and balance are separate limits. A light airplane can still be dangerously out of balance.",
          },
        ],
        answer: "unstable",
        explanation:
          "With the CG too far aft, the airplane is less stable in pitch and the elevator has less leverage to push the nose down. A stall can be hard to recover from, and a spin may become unrecoverable. That is why both the weight and the CG must be inside their limits.",
        difficulty: 1,
      },
    },
    {
      type: "question",
      question: {
        id: "pf10-terms",
        format: "match",
        conceptIds: ["datum-arm-moment", "useful-load", "empty-weight"],
        prompt: "Match each weight and balance term to its meaning.",
        pairs: [
          { id: "datum", term: "Datum", definition: "The reference point that every arm is measured from" },
          { id: "arm", term: "Arm", definition: "The distance from the datum to an item, in inches" },
          { id: "moment", term: "Moment", definition: "An item's weight multiplied by its arm" },
          { id: "useful", term: "Useful load", definition: "The weight of people, baggage and usable fuel the airplane can carry" },
        ],
        explanation:
          "Everything starts at the datum, a fixed reference point chosen by the manufacturer. An arm is a distance from it, a moment is weight times arm, and the useful load is the maximum weight minus the empty weight: what you can add for people, baggage and fuel.",
        difficulty: 1,
      },
    },
    {
      type: "question",
      question: {
        id: "pf10-high-hot-humid",
        format: "multiple-choice",
        conceptIds: ["high-hot-humid", "humidity-effects"],
        prompt: "Which day gives the highest density altitude at the same airport, and so the longest takeoff roll?",
        options: [
          { id: "hot-humid", text: "A hot, humid afternoon" },
          {
            id: "cold-dry",
            text: "A cold, dry morning",
            feedback: "Cold, dry air is dense, which gives a low density altitude and better performance.",
          },
          {
            id: "cool-dry",
            text: "A cool, dry evening",
            feedback: "Cooler, drier air is denser than hot, humid air, so performance is better.",
          },
        ],
        answer: "hot-humid",
        explanation:
          "Heat makes air less dense, and so does humidity, because water vapor is lighter than the dry air it replaces. High, hot and humid conditions all raise the density altitude, so the engine makes less power, the propeller and wings work less well, and takeoffs get longer.",
        difficulty: 1,
      },
    },
    {
      type: "question",
      question: {
        id: "pf10-cg",
        format: "numeric",
        conceptIds: ["cg-formula", "loading-table"],
        prompt: "You add up a load sheet for the example trainer. Where is the center of gravity? Round to one decimal place.",
        given: [
          { label: "Total weight", value: "2,280 lb" },
          { label: "Total moment", value: "91,000 lb-in" },
        ],
        answer: 39.9,
        tolerance: 0.1,
        unit: "in aft of datum",
        explanation:
          "CG = total moment ÷ total weight = 91,000 ÷ 2,280 = 39.9 in aft of the datum. For the example trainer at 2,280 lb, the CG range runs from about 38.3 in to 46.0 in, so this load is inside the limits.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "pf10-envelope-aft",
        format: "identify",
        conceptIds: ["cg-range", "envelope-check"],
        prompt:
          "This is the example trainer's CG envelope. Tap the line that marks the aft CG limit: a loading point to the right of it is too far aft.",
        visual: {
          name: "cg-envelope",
          props: { showLabels: false },
          alt: "The example trainer's CG envelope with weight up the side and CG across the bottom. Each limit can be selected.",
        },
        answer: "aft-limit",
        explanation:
          "On a CG envelope the CG grows from left to right, so the aft limit is the line on the right side of the shaded area. For the example trainer it sits at 46.0 in at every weight. The sloping line on the left is the forward limit, and the line across the top is the maximum weight.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "pf10-fuel-burn",
        format: "true-false",
        conceptIds: ["fuel-burn-cg"],
        prompt:
          "In the example trainer, the fuel sits at 48 in, behind the loaded CG of about 40 in. As fuel burns off in flight, the CG moves forward.",
        answer: true,
        explanation:
          "Burning fuel removes weight from a point behind the CG, so the CG moves forward. Pilots check the CG for landing as well as takeoff, because a load that starts near the forward limit can move past it as the fuel burns.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "pf10-pressure-altitude",
        format: "numeric",
        conceptIds: ["pressure-altitude"],
        prompt: "Field elevation is 2,000 ft and the altimeter setting is 29.72 inHg. What is the pressure altitude?",
        given: [
          { label: "Field elevation", value: "2,000 ft" },
          { label: "Altimeter setting", value: "29.72 inHg" },
        ],
        answer: 2200,
        tolerance: 10,
        unit: "ft",
        explanation:
          "Add 1,000 ft for each inch of mercury below 29.92. 29.92 − 29.72 = 0.20 inHg, and 0.20 × 1,000 = 200 ft. Pressure altitude = 2,000 + 200 = 2,200 ft. (Simplified rule of thumb.)",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "pf10-density-altitude",
        format: "numeric",
        conceptIds: ["density-altitude", "standard-temperature"],
        prompt:
          "The pressure altitude is 5,000 ft and the temperature is 25 °C. Using the simplified rule of about 120 ft for each degree above standard, what is the density altitude?",
        given: [
          { label: "Pressure altitude", value: "5,000 ft" },
          { label: "Temperature", value: "25 °C" },
        ],
        answer: 7400,
        tolerance: 100,
        unit: "ft",
        explanation:
          "Standard temperature at 5,000 ft is 15 − (2 × 5) = 5 °C. It is 25 − 5 = 20 °C warmer than standard, and 20 × 120 = 2,400 ft. Density altitude = 5,000 + 2,400 = 7,400 ft. The airplane will perform as if it were at 7,400 ft.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "pf10-takeoff-table",
        format: "numeric",
        conceptIds: ["performance-tables"],
        prompt:
          "Read the example takeoff table. At a pressure altitude of 4,000 ft and 20 °C, how much distance does the example trainer need to clear a 50 ft obstacle?",
        visual: {
          name: "takeoff-table",
          props: { showNotes: false },
          alt: "The example trainer's takeoff distance table at 2,450 lb, with pressure altitudes down the side and temperatures across the top.",
        },
        answer: 2405,
        tolerance: 10,
        unit: "ft",
        explanation:
          "Find the 4,000 ft row and the 20 °C column. That cell shows a ground roll of 1,335 ft and 2,405 ft to clear a 50 ft obstacle. The obstacle number is the one to compare with the runway when there is anything to climb over at the far end.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "pf10-climb-speeds",
        format: "multiple-choice",
        conceptIds: ["climb-speeds"],
        prompt: "You need to climb over a tall obstacle soon after takeoff. Which speed gives the most height in the shortest distance over the ground?",
        options: [
          { id: "vx", text: "Vx, the best angle of climb speed" },
          {
            id: "vy",
            text: "Vy, the best rate of climb speed",
            feedback: "Vy gives the most height in the least time, not the least distance.",
          },
          {
            id: "cruise",
            text: "Cruise climb speed",
            feedback: "A cruise climb trades climb for forward speed and visibility, so it covers more ground per foot of height.",
          },
        ],
        answer: "vx",
        explanation:
          "Vx, the best angle of climb speed, gives the greatest gain in altitude for the distance flown, which is what you need to clear an obstacle. Vy, the best rate of climb speed, gives the greatest gain in altitude for the time spent.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "pf10-crosswind",
        format: "numeric",
        conceptIds: ["crosswind-component", "wind-angle"],
        prompt:
          "You plan to take off on runway 36 (heading 360°). The wind is from 030° at 20 kt. What is the crosswind component, to the nearest knot?",
        given: [
          { label: "Runway heading", value: "360°" },
          { label: "Wind", value: "030° at 20 kt" },
        ],
        answer: 10,
        tolerance: 1,
        unit: "kt",
        explanation:
          "The wind is 30° off the runway. The crosswind is the wind speed times the sine of that angle: 20 × 0.5 = 10 kt, from the right. That is inside the example trainer's demonstrated crosswind of 15 kt.",
        difficulty: 3,
      },
    },
    {
      type: "question",
      question: {
        id: "pf10-go-no-go",
        format: "scenario",
        conceptIds: ["runway-margin", "performance-go-no-go"],
        scenario: `It is a hot afternoon at fictional Dunmore Regional, with a pressure altitude of about 2,000 ft and a temperature of 30 °C. The runway is 2,300 ft long, with trees at the far end. The example takeoff table says the trainer, at maximum weight, needs 1,205 ft of ground roll and 2,170 ft to clear a 50 ft obstacle. ${NOTICE}`,
        prompt: "What is the best decision?",
        options: [
          {
            id: "change-plan",
            text: "Don't go as planned: lighten the load or wait for cooler air, because the margin is far too thin",
          },
          {
            id: "go-ground-roll",
            text: "Go, because the 1,205 ft ground roll is barely half the runway",
            feedback: "With trees at the end, the distance to clear a 50 ft obstacle is the number that matters, and it uses almost all of the runway.",
          },
          {
            id: "go-fits",
            text: "Go, because 2,170 ft is less than 2,300 ft, so the takeoff fits",
            feedback: "Fitting on paper by 130 ft is not enough. Table numbers come from ideal conditions, and a real takeoff often needs more.",
          },
        ],
        answer: "change-plan",
        explanation:
          "The table leaves only 130 ft to spare over the trees, and real takeoffs often need more distance than the book shows. Less weight, cooler air (early morning) or a longer runway would give a real margin. Under 14 CFR 91.103, the pilot must know the runway lengths and takeoff distance data before the flight.",
        difficulty: 3,
      },
    },
  ],
};

export default lesson;
