import { ACS_PRIVATE, AFH, PHAK, cfr14 } from "../../references";
import { EXAMPLE_NOTICE } from "@/lib/performance/example-airplane";

const TABLE_ALT =
  "The example trainer's takeoff distance table at 2,450 lb: pressure altitudes from 0 to 8,000 ft down the side, temperatures from 0 to 40 °C across the top, and in each cell the ground roll above the total distance to clear a 50 ft obstacle.";

// The example trainer's landing table, used only in this course. Flaps down, paved, level, dry runway, no wind.
const LANDING_GIVEN = [
  { label: "2,000 ft, 30 °C", value: "Ground roll 645 ft, total over 50 ft 1,415 ft" },
  { label: "Corrections", value: "Headwind: −10% per 9 kt. Tailwind: +10% per 2 kt, up to 10 kt" },
  { label: "Data", value: "Example airplane only" },
];

const lesson = {
  id: "takeoff-landing-performance",
  subjectId: "performance",
  order: 6,
  title: "Takeoff and Landing Performance",
  summary: "Read a takeoff table, correct it for wind, weight and runway, and work out the landing distance.",
  objective:
    "Read ground roll and distance over a 50 ft obstacle from takeoff and landing tables, apply the corrections for wind, weight, runway surface and slope, and compare the result with the runway available.",
  estimatedMinutes: 12,
  concepts: [
    {
      id: "performance-tables",
      label: "Reading performance tables",
      description:
        "Takeoff and landing tables give the ground roll and the total distance over a 50 ft obstacle for each pressure altitude and temperature, under stated conditions.",
    },
    {
      id: "wind-and-weight-corrections",
      label: "Wind and weight corrections",
      description:
        "A headwind shortens takeoff and landing distances and a tailwind lengthens them a lot. More weight makes both longer, and the table's notes say how much to correct.",
    },
    {
      id: "runway-surface-slope",
      label: "Runway surface and slope",
      description:
        "Grass, soft, wet or snowy runways lengthen the takeoff roll and can weaken braking. An upslope lengthens the takeoff, and a downslope lengthens the landing.",
    },
    {
      id: "landing-distance",
      label: "Landing distance",
      description:
        "The landing table gives the distance to land over a 50 ft obstacle and the ground roll. Weight, wind, surface and slope change it just as they change takeoffs.",
    },
  ],
  references: [
    { ...PHAK, section: "Chapter 11: Aircraft Performance (Takeoff Performance; Landing Performance; Runway Surface and Gradient; Takeoff and Landing Charts)" },
    { ...AFH, section: "Chapter 6: Takeoffs and Departure Climbs" },
    cfr14("91.103", "Preflight action"),
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task F: Performance and Limitations" },
  ],
  steps: [
    {
      type: "concept",
      id: "why-check",
      title: "Will the runway be long enough?",
      body: [
        "Before every flight, a pilot must know that the runway is long enough. The rule is written into **14 CFR 91.103**: before a flight, the pilot must become familiar with the **runway lengths** at each airport to be used and the airplane's **takeoff and landing distance** information.",
        "That information lives in the **performance section** of the flight manual, usually as tables or charts. Each one is made for stated conditions, such as weight, flap setting, runway surface and wind. When your day differs, you correct the numbers.",
        "In this lesson you will use the example trainer's takeoff table, then a landing table, and then the corrections that turn the book numbers into your numbers.",
      ],
      callouts: [{ kind: "example", text: EXAMPLE_NOTICE }],
    },
    {
      type: "concept",
      id: "reading-table",
      title: "Reading a takeoff table",
      body: [
        "Find the row for the **pressure altitude** and the column for the **temperature**. Each cell gives two numbers. The **ground roll** is the distance on the runway before the wheels leave it. The **total over 50 ft** is the distance from the start of the roll until the airplane is 50 ft above the runway, as if clearing a 50 ft obstacle.",
        "Use the total over 50 ft whenever there is anything to climb over at the end of the runway, and as your usual safety check. It is always the bigger number.",
        "If your conditions fall between rows or columns, the simplest safe method is to use the **next higher** altitude and temperature. That gives a slightly longer, conservative distance.",
      ],
      visual: {
        name: "takeoff-table",
        props: { highlightCell: { pressureAltitudeFt: 4000, tempC: 20 } },
        alt: `${TABLE_ALT} The cell for 4,000 ft and 20 °C is highlighted: ground roll 1,335 ft and 2,405 ft over 50 ft.`,
      },
      callouts: [
        {
          kind: "example",
          text: `At 4,000 ft pressure altitude and 20 °C, the example trainer needs a ground roll of 1,335 ft and 2,405 ft to clear a 50 ft obstacle. ${EXAMPLE_NOTICE}`,
        },
        {
          kind: "simplified",
          text: "Pilots can also interpolate, working out a value partway between two rows or columns. Rounding up to the next higher row and column is quicker and errs on the safe side.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf6-read-ground-roll",
        format: "numeric",
        conceptIds: ["performance-tables"],
        prompt: "Use the example takeoff table. At a pressure altitude of 2,000 ft and 20 °C, what is the ground roll?",
        visual: { name: "takeoff-table", props: { showNotes: false }, alt: TABLE_ALT },
        answer: 1120,
        tolerance: 5,
        unit: "ft",
        explanation:
          "In the 2,000 ft row and the 20 °C column, the top number is the ground roll, 1,120 ft. The bottom number, 2,015 ft, is the total to clear a 50 ft obstacle.",
        difficulty: 1,
      },
    },
    {
      type: "question",
      question: {
        id: "pf6-identify-over-50",
        format: "identify",
        conceptIds: ["performance-tables"],
        prompt: "Tap the numbers that tell you the total distance to clear a 50 ft obstacle.",
        visual: { name: "takeoff-table", props: { showLabels: false }, alt: TABLE_ALT },
        answer: "over-50-ft",
        explanation:
          "In each cell, the bottom number is the total distance over a 50 ft obstacle, and the top number is the ground roll. The obstacle distance is always the longer one.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "corrections",
      title: "Correcting for wind and weight",
      body: [
        "The example table assumes **no wind**. Its notes give the corrections: with a **headwind**, decrease the distances **10% for each 9 kt**. With a **tailwind**, increase them **10% for each 2 kt**, up to 10 kt. A small tailwind costs far more than a small headwind saves.",
        "**Weight** matters too. The example table is for the maximum weight, 2,450 lb, so a lighter airplane does a little better. The FAA's handbook gives a feel for the effect: 10 percent more weight means **at least 21 percent** more takeoff distance.",
        "Apply corrections to the number you will compare with the runway, usually the total over 50 ft.",
      ],
      callouts: [
        {
          kind: "example",
          text: `At 4,000 ft and 20 °C with a 9 kt headwind: 2,405 ft − 10% = 2,405 − 240.5 ≈ 2,165 ft over 50 ft. With a 4 kt tailwind instead: 2,405 + 20% = 2,405 + 481 = 2,886 ft. ${EXAMPLE_NOTICE}`,
        },
        {
          kind: "safety",
          text: "Avoid taking off or landing with a tailwind whenever another runway is available. Even a few knots of tailwind can add hundreds of feet.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf6-headwind",
        format: "numeric",
        conceptIds: ["wind-and-weight-corrections", "performance-tables"],
        prompt:
          "The example table gives 2,405 ft over a 50 ft obstacle at 4,000 ft and 20 °C. There is a 9 kt headwind. Using the table's note, what is the corrected distance? Round to the nearest 5 ft.",
        given: [
          { label: "Table distance over 50 ft", value: "2,405 ft" },
          { label: "Headwind", value: "9 kt" },
          { label: "Note", value: "Decrease distances 10% for each 9 kt of headwind" },
        ],
        answer: 2165,
        tolerance: 10,
        unit: "ft",
        explanation: "9 kt of headwind is one step of 10%. 10% of 2,405 is about 240 ft, so the corrected distance is 2,405 − 240 ≈ 2,165 ft.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "pf6-tailwind",
        format: "numeric",
        conceptIds: ["wind-and-weight-corrections"],
        prompt:
          "The table gives a ground roll of 1,120 ft. The wind is a 4 kt tailwind. Using the note of 10% more for each 2 kt of tailwind, what is the corrected ground roll?",
        given: [
          { label: "Table ground roll", value: "1,120 ft" },
          { label: "Tailwind", value: "4 kt" },
          { label: "Note", value: "Increase distances 10% for each 2 kt of tailwind, up to 10 kt" },
        ],
        answer: 1344,
        tolerance: 5,
        unit: "ft",
        explanation: "4 kt is two steps of 2 kt, so add 20%. 20% of 1,120 is 224 ft, and 1,120 + 224 = 1,344 ft. Just 4 kt of tailwind added more than 200 ft.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "surface-and-slope",
      title: "Runway surface and slope",
      body: [
        "Tables assume a **paved, level, dry** runway. **Grass**, soft ground, standing water, slush and snow all drag on the wheels and lengthen the takeoff roll. The example trainer's note says to add **15% to the ground roll** on dry grass, and tall or wet grass needs more.",
        "A **wet** or slippery runway also weakens braking, so landing rolls get longer.",
        "**Slope** matters as well. Taking off **uphill** means accelerating against a slope, so the takeoff gets longer. Landing **downhill** means the slope keeps you rolling, so the landing gets longer. Where you can, take off downhill and land uphill, as long as the wind allows it.",
      ],
      callouts: [
        {
          kind: "example",
          text: `At 2,000 ft and 30 °C the ground roll is 1,205 ft. On dry grass: 1,205 + 15% = 1,205 + 181 = 1,386 ft. ${EXAMPLE_NOTICE}`,
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf6-surface-match",
        format: "match",
        conceptIds: ["runway-surface-slope"],
        prompt: "Match each runway condition to its effect.",
        pairs: [
          { id: "upslope", term: "Taking off uphill", definition: "Longer takeoff, because the airplane accelerates against the slope" },
          { id: "downslope", term: "Landing downhill", definition: "Longer landing roll, because the slope keeps the airplane rolling" },
          { id: "grass", term: "Dry grass runway", definition: "Longer ground roll, because the grass drags on the wheels" },
          { id: "wet", term: "Wet paved runway", definition: "Weaker braking, so the landing roll gets longer" },
        ],
        explanation:
          "Anything that drags on the wheels or fights the acceleration lengthens the takeoff. Anything that weakens braking or keeps the airplane rolling lengthens the landing.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "landing",
      title: "Landing distance",
      body: [
        "Landing tables work the same way: find the pressure altitude and temperature, then read the **ground roll** and the **total over 50 ft**, the distance from crossing 50 ft above the runway to a full stop.",
        "The same corrections apply. A headwind shortens the landing and a tailwind lengthens it a lot. Weight matters too: the FAA's handbook says a 10 percent heavier airplane needs about **10 percent more** landing distance.",
        "Landing numbers assume a stable approach at the right speed. Coming in fast, or touching down far along the runway, uses up distance the table never counted.",
      ],
      callouts: [
        {
          kind: "example",
          title: "The example trainer's landing table",
          text: `Flaps down, paved, level, dry runway, no wind, at 2,450 lb. At 0 ft and 20 °C: ground roll 580 ft, 1,320 ft over 50 ft. At 2,000 ft and 30 °C: 645 ft and 1,415 ft. At 4,000 ft and 20 °C: 670 ft and 1,450 ft. The wind corrections match the takeoff table. ${EXAMPLE_NOTICE}`,
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf6-landing-tailwind",
        format: "scenario",
        conceptIds: ["landing-distance", "wind-and-weight-corrections"],
        scenario: `You are landing the example trainer at fictional Birch Point on a runway 1,750 ft long, with trees before it. Conditions are close to 2,000 ft pressure altitude and 30 °C. The wind gives a 4 kt tailwind on this runway and a 4 kt headwind on the opposite runway. Example data, not live weather. ${EXAMPLE_NOTICE}`,
        prompt: "The table gives 1,415 ft over 50 ft with no wind. Which runway should you plan to use?",
        options: [
          { id: "into-wind", text: "The opposite runway, into the wind, because the tailwind adds about 280 ft" },
          {
            id: "tailwind-fine",
            text: "This runway, because 1,415 ft fits easily in 1,750 ft",
            feedback: "1,415 ft is the no-wind number. With 4 kt of tailwind it grows by 20%, to about 1,700 ft, leaving almost no margin.",
          },
          {
            id: "either",
            text: "Either one, because 4 kt of wind is too light to matter",
            feedback: "A 4 kt tailwind adds 20%, about 280 ft. Light winds matter a lot when they push from behind.",
          },
        ],
        answer: "into-wind",
        explanation:
          "With a 4 kt tailwind: 1,415 + 20% = 1,415 + 283 ≈ 1,700 ft, leaving only about 50 ft on a 1,750 ft runway. Landing into the wind cuts the distance instead, to a little under 1,415 ft. Choose the runway that gives a real margin.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "pf6-p-read-over-50",
      format: "numeric",
      conceptIds: ["performance-tables"],
      prompt: "Use the example takeoff table. At 6,000 ft pressure altitude and 10 °C, how far does the example trainer need to clear a 50 ft obstacle?",
      visual: { name: "takeoff-table", props: { showNotes: false }, alt: TABLE_ALT },
      answer: 2630,
      tolerance: 5,
      unit: "ft",
      explanation: "In the 6,000 ft row and the 10 °C column, the bottom number is 2,630 ft over a 50 ft obstacle. The ground roll above it is 1,460 ft.",
      difficulty: 1,
    },
    {
      id: "pf6-p-between-rows",
      format: "multiple-choice",
      conceptIds: ["performance-tables"],
      prompt: "Today's pressure altitude is 3,000 ft and the temperature is 25 °C. The example table has rows every 2,000 ft and columns every 10 °C. What is the simplest safe way to use it?",
      options: [
        { id: "next-higher", text: "Use the 4,000 ft row and the 30 °C column" },
        {
          id: "next-lower",
          text: "Use the 2,000 ft row and the 20 °C column",
          feedback: "Rounding down gives a distance that is too short for today. Round toward the worse conditions instead.",
        },
        {
          id: "sea-level",
          text: "Use the 0 ft row, since the airport is low",
          feedback: "The table needs today's pressure altitude, not an easier row. This would badly underestimate the distance.",
        },
      ],
      answer: "next-higher",
      explanation:
        "Higher altitudes and temperatures need more distance, so rounding up to the 4,000 ft row and 30 °C column gives a slightly longer, conservative number. Interpolating between rows would also work.",
      difficulty: 3,
    },
    {
      id: "pf6-p-grass",
      format: "numeric",
      conceptIds: ["runway-surface-slope"],
      prompt:
        "At sea level and 20 °C, the example table gives a ground roll of 945 ft. You are taking off from a dry grass runway. Using the note to add 15% to the ground roll, what is the corrected ground roll?",
      given: [
        { label: "Table ground roll", value: "945 ft" },
        { label: "Note", value: "Dry grass runway: increase ground roll 15%" },
      ],
      answer: 1087,
      tolerance: 5,
      unit: "ft",
      explanation: "15% of 945 is about 142 ft, so the ground roll on dry grass is 945 + 142 ≈ 1,087 ft.",
      difficulty: 2,
    },
    {
      id: "pf6-p-weight",
      format: "true-false",
      conceptIds: ["wind-and-weight-corrections"],
      prompt: "A heavier airplane needs a shorter takeoff distance, because its weight helps the tires grip.",
      answer: false,
      explanation:
        "A heavier airplane needs a higher speed to lift off and accelerates more slowly, so it needs a longer takeoff. The FAA's handbook says 10 percent more weight means at least 21 percent more takeoff distance.",
      difficulty: 1,
    },
    {
      id: "pf6-p-landing-read",
      format: "numeric",
      conceptIds: ["landing-distance"],
      prompt: "The example trainer's landing table gives these values. With a 9 kt headwind, what is the corrected landing distance over 50 ft? Round to the nearest 5 ft.",
      given: LANDING_GIVEN,
      answer: 1275,
      tolerance: 10,
      unit: "ft",
      explanation: "A 9 kt headwind takes off 10%. 10% of 1,415 is 141.5 ft, and 1,415 − 141.5 = 1,273.5 ft, which rounds to 1,275 ft.",
      difficulty: 2,
    },
    {
      id: "pf6-p-slope-choice",
      format: "multiple-choice",
      conceptIds: ["runway-surface-slope", "landing-distance"],
      prompt: "A runway slopes noticeably uphill toward one end, and the wind is calm. To make the landing roll as short as possible, which way should you land?",
      options: [
        { id: "uphill", text: "Land uphill, so the slope helps slow the airplane" },
        {
          id: "downhill",
          text: "Land downhill, so the airplane touches down sooner",
          feedback: "Landing downhill lets the slope keep the airplane rolling, which lengthens the landing roll.",
        },
        {
          id: "same",
          text: "It makes no difference which way you land",
          feedback: "Slope makes a real difference. Uphill slows you down; downhill keeps you rolling.",
        },
      ],
      answer: "uphill",
      explanation:
        "Rolling uphill helps the brakes, so the landing is shorter. With a calm wind, land uphill and take off downhill. When there is a wind, weigh it against the slope, because a tailwind can cost more than the slope saves.",
      difficulty: 2,
    },
  ],
};

export default lesson;
