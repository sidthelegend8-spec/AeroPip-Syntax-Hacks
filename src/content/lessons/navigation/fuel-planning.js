import { CFR_91_151, PHAK } from "../../references";

const lesson = {
  id: "fuel-planning",
  subjectId: "navigation",
  order: 8,
  title: "Basic Fuel Planning",
  summary: "Work out how much fuel a flight needs, including the legal VFR reserve.",
  objective:
    "Calculate fuel required from time and burn rate, add the 14 CFR 91.151 day or night VFR reserve, and explain why only usable fuel counts in the plan.",
  estimatedMinutes: 8,
  concepts: [
    {
      id: "fuel-burn",
      label: "Fuel burn rate",
      description:
        "How much fuel the engine uses each hour, in gallons per hour (gph), taken from the airplane's performance data.",
    },
    {
      id: "fuel-required",
      label: "Calculating fuel required",
      description:
        "Fuel required is time in hours multiplied by the burn rate, plus allowances for taxi and climb and the required reserve.",
    },
    {
      id: "vfr-fuel-reserves",
      label: "VFR fuel reserves",
      description:
        "14 CFR 91.151 requires enough fuel to reach the first point of intended landing plus at least 30 minutes by day or 45 minutes at night.",
    },
    {
      id: "usable-fuel",
      label: "Usable fuel and fuel weight",
      description: "Only usable fuel counts toward the plan, and aviation gasoline weighs about 6 lb per gallon.",
    },
  ],
  references: [
    { ...PHAK, section: "Chapter 16: Navigation" },
    { ...PHAK, section: "Chapter 11: Aircraft Performance" },
    CFR_91_151,
  ],
  steps: [
    {
      type: "concept",
      id: "fuel-burn-rate",
      title: "How fast the engine drinks",
      body: [
        "An engine burns fuel at a rate measured in **gallons per hour (gph)**. The rate depends mainly on the power setting, the altitude and the fuel mixture. You find it in the performance section of the airplane's **Pilot's Operating Handbook (POH)**.",
        "Contrail's example trainer burns **8 gph** at normal cruise. Climbing at high power burns more than that, and throttling back burns less.",
      ],
      callouts: [
        {
          kind: "simplified",
          text: "This course uses one cruise burn rate, 8 gph, for the whole flight. Real planning uses the POH figures for each phase, such as climb and cruise.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav8-burn-meaning",
        format: "multiple-choice",
        conceptIds: ["fuel-burn"],
        prompt: "The example trainer has a cruise fuel burn of 8 gph. What does that mean?",
        options: [
          { id: "per-hour", text: "The engine uses about 8 gallons of fuel each hour" },
          {
            id: "tank-size",
            text: "The fuel tanks hold 8 gallons",
            feedback: "That would be fuel capacity. The trainer holds 38 gal usable; 8 gph is how fast it uses fuel.",
          },
          {
            id: "per-mile",
            text: "The airplane flies 8 NM on each gallon",
            feedback: "Miles per gallon is a different measure. Gallons per hour tells you how much fuel is used in time.",
          },
        ],
        answer: "per-hour",
        explanation:
          "Gph means gallons per hour. At 8 gph, a 1-hour flight uses about 8 gallons and a 30-minute flight about 4 gallons.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "fuel-for-the-trip",
      title: "Fuel for the trip",
      body: [
        "**Fuel required** for a flight is time multiplied by burn rate. The time must be in hours, so convert minutes first by dividing by 60. A 90 min flight is 1.5 h.",
        "Real plans also add a little fuel for engine start, taxi, takeoff and climb, using figures from the POH. To keep the arithmetic simple, the examples in this lesson leave that allowance out.",
      ],
      callouts: [
        {
          kind: "example",
          title: "A 1.5 hour flight",
          text: "At 8 gph, a 1.5 h flight needs 1.5 × 8 = 12 gal for the trip itself.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav8-trip-fuel",
        format: "numeric",
        conceptIds: ["fuel-required", "fuel-burn"],
        prompt:
          "How much fuel does the example trainer burn on a flight of 1 h 15 min? Do not include a reserve. Give your answer in gallons.",
        given: [
          { label: "Time en route", value: "1 h 15 min" },
          { label: "Fuel burn", value: "8 gph" },
        ],
        answer: 10,
        tolerance: 0.5,
        unit: "gal",
        explanation: "15 min is a quarter of an hour, so 1 h 15 min is 1.25 h. Then 1.25 × 8 = 10 gal.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "legal-reserve",
      title: "The legal VFR reserve",
      body: [
        "The regulations set a minimum. Under **14 CFR 91.151**, you may not begin a VFR flight in an airplane unless, considering the wind and forecast weather, there is enough fuel to fly to the **first point of intended landing** and then, at normal cruising speed, for at least **30 more minutes by day** or **45 more minutes at night**.",
        "For the example trainer at 8 gph, the day reserve is 0.5 h × 8 = **4 gal** and the night reserve is 0.75 h × 8 = **6 gal**.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Day trip of 1.5 hours",
          text: "Trip fuel 12 gal + day reserve 4 gal = 16 gal minimum at takeoff, before any taxi and climb allowance.",
        },
        {
          kind: "note",
          text: "This is a plain-language summary. Read 14 CFR 91.151 itself for the exact wording.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav8-day-reserve-tf",
        format: "true-false",
        conceptIds: ["vfr-fuel-reserves"],
        prompt:
          "For a day VFR flight in an airplane, 14 CFR 91.151 requires enough fuel to reach the first point of intended landing plus at least 45 more minutes.",
        answer: false,
        explanation:
          "False. By day the minimum is 30 minutes of flying at normal cruising speed. The 45-minute minimum applies at night.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "usable-fuel-and-weight",
      title: "Usable fuel and fuel weight",
      body: [
        "Not all the fuel in the tanks can reach the engine. A small amount, the **unusable fuel**, stays in the tanks and lines. Only **usable fuel** counts in your plan. The example trainer holds **38 gal usable**.",
        "Fuel also has weight. Aviation gasoline (**avgas**) weighs about **6 lb per gallon**, so full usable fuel in the trainer weighs about 38 × 6 = 228 lb. With a heavy load of people and bags, you may not be able to fill the tanks, which makes the fuel plan even more important.",
      ],
    },
    {
      type: "question",
      question: {
        id: "nav8-match-fuel-terms",
        format: "match",
        conceptIds: ["usable-fuel", "vfr-fuel-reserves", "fuel-burn"],
        prompt: "Match each fuel planning term with its meaning.",
        pairs: [
          { id: "usable", term: "Usable fuel", definition: "Fuel the engine can actually draw from the tanks in flight" },
          { id: "unusable", term: "Unusable fuel", definition: "Fuel left in the tanks and lines that cannot be relied on" },
          { id: "day-reserve", term: "Day VFR reserve", definition: "At least 30 more minutes of flying at normal cruise" },
          { id: "night-reserve", term: "Night VFR reserve", definition: "At least 45 more minutes of flying at normal cruise" },
          { id: "burn", term: "Fuel burn", definition: "Gallons used per hour, from the airplane's performance data" },
        ],
        explanation:
          "Plan with usable fuel only, work out the trip fuel from the burn rate, and make sure the day or night reserve is still in the tanks when you land.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "more-than-the-minimum",
      title: "Plan for more than the minimum",
      body: [
        "The reserve is a legal **minimum**, not a target. Winds can be stronger than forecast, a runway can close, or you may need to divert or wait for traffic. Many pilots and flight schools set a personal minimum of at least **1 hour** of fuel on landing.",
        "Plan never to use the reserve. If the plan shows you would land with less than the reserve, fix it on the ground: **add fuel** if the weight allows, or **plan a fuel stop** along the way.",
      ],
      callouts: [
        {
          kind: "safety",
          text: "Running out of fuel, or mismanaging it, still causes accidents. Check the fuel quantity visually before every flight, and keep track of time and fuel in the air.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav8-ald-dnm-fuel",
        format: "numeric",
        conceptIds: ["fuel-required", "vfr-fuel-reserves"],
        prompt:
          "In the fictional training area, a day VFR flight from Alder Field (ALD) to Dunmore Regional (DNM) has an estimated time en route of 95 min with the example wind of 360° at 20 kt. What is the least fuel that meets the day VFR reserve rule? Round to the nearest tenth of a gallon.",
        given: [
          { label: "Time en route", value: "95 min" },
          { label: "Fuel burn", value: "8 gph" },
          { label: "Reserve", value: "30 min at normal cruise (day VFR)" },
          { label: "Taxi and climb allowance", value: "Not included (simplified)" },
        ],
        answer: 16.7,
        tolerance: 0.3,
        unit: "gal",
        explanation:
          "Trip fuel: 95 ÷ 60 × 8 = 12.7 gal. Day reserve: 30 min at 8 gph = 4 gal. Total: 12.7 + 4 = 16.7 gal of usable fuel.",
        difficulty: 3,
      },
    },
    {
      type: "question",
      question: {
        id: "nav8-short-on-reserve",
        format: "scenario",
        conceptIds: ["vfr-fuel-reserves", "usable-fuel"],
        scenario:
          "Jordan is planning a day VFR flight in the example trainer with an estimated time en route of 2 h at 8 gph. The tanks currently hold 18 gal of usable fuel, and the airplane's weight allows more.",
        prompt: "What should Jordan do?",
        options: [
          { id: "add-fuel", text: "Add fuel or plan a fuel stop so the reserve is met, and preferably exceeded" },
          {
            id: "enough-for-trip",
            text: "Go as planned, because 18 gal is more than the 16 gal the trip needs",
            feedback:
              "Reaching the destination is not enough. The rule also requires at least 30 more minutes, 4 gal here, so 20 gal is the legal minimum.",
          },
          {
            id: "fly-faster",
            text: "Go, and use more power to arrive sooner",
            feedback: "More power burns more fuel per hour, not less. It does not create a legal reserve.",
          },
          {
            id: "count-unusable",
            text: "Count the unusable fuel in the tanks to make up the difference",
            feedback: "Unusable fuel cannot be relied on in flight. Only usable fuel counts toward the plan.",
          },
        ],
        answer: "add-fuel",
        explanation:
          "The flight needs 2 × 8 = 16 gal plus a 4 gal day reserve, so 20 gal is the legal minimum. With only 18 gal, Jordan should add fuel or plan a fuel stop before takeoff.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "nav8-p-burn-source",
      format: "multiple-choice",
      conceptIds: ["fuel-burn"],
      prompt: "Where do you find the fuel burn rate for a particular power setting and altitude?",
      options: [
        { id: "poh", text: "In the performance section of the airplane's POH" },
        {
          id: "fuel-gauge",
          text: "On the fuel gauges",
          feedback: "Fuel gauges show how much fuel is in the tanks, not how fast it is being used.",
        },
        {
          id: "sectional",
          text: "On the sectional chart",
          feedback: "A sectional chart shows airports, terrain and airspace. It has no airplane performance data.",
        },
      ],
      answer: "poh",
      explanation:
        "Fuel burn depends on the airplane, its power setting and its altitude, so it comes from the performance charts or tables in the POH.",
      difficulty: 1,
    },
    {
      id: "nav8-p-unusable-tf",
      format: "true-false",
      conceptIds: ["usable-fuel"],
      prompt: "When you plan a flight, you may count every gallon the tanks can hold, including the unusable fuel.",
      answer: false,
      explanation:
        "False. Unusable fuel cannot be relied on to reach the engine, so only usable fuel counts toward the trip and the reserve.",
      difficulty: 1,
    },
    {
      id: "nav8-p-night-reserve",
      format: "numeric",
      conceptIds: ["vfr-fuel-reserves"],
      prompt:
        "How many gallons is the night VFR reserve for the example trainer? Give your answer in gallons.",
      given: [
        { label: "Night VFR reserve", value: "45 min at normal cruise" },
        { label: "Fuel burn", value: "8 gph" },
      ],
      answer: 6,
      tolerance: 0.5,
      unit: "gal",
      explanation: "45 min is 0.75 h, and 0.75 × 8 = 6 gal.",
      difficulty: 2,
    },
    {
      id: "nav8-p-fuel-weight",
      format: "numeric",
      conceptIds: ["usable-fuel"],
      prompt: "The tanks hold 25 gal of usable avgas. About how much does that fuel weigh? Give a whole number of pounds.",
      given: [
        { label: "Usable fuel", value: "25 gal" },
        { label: "Avgas weight", value: "About 6 lb per gallon" },
      ],
      answer: 150,
      tolerance: 2,
      unit: "lb",
      explanation: "25 gal × 6 lb per gallon = 150 lb. Fuel weight goes into the airplane's weight and balance.",
      difficulty: 2,
    },
    {
      id: "nav8-p-reserve-meaning",
      format: "multiple-choice",
      conceptIds: ["vfr-fuel-reserves"],
      prompt: "Which statement about the 30-minute day VFR reserve is true?",
      options: [
        { id: "minimum", text: "It is a legal minimum, and many pilots plan to land with more, such as 1 hour" },
        {
          id: "spare",
          text: "It is spare fuel you can plan to use if the trip takes longer",
          feedback: "Plan never to use the reserve. It is there for the unexpected, such as stronger winds or a diversion.",
        },
        {
          id: "long-only",
          text: "It only applies to flights longer than one hour",
          feedback: "The reserve applies to every VFR flight in an airplane, however short.",
        },
      ],
      answer: "minimum",
      explanation:
        "14 CFR 91.151 sets the least fuel you may legally start with. Careful pilots treat it as a floor and plan to land with a comfortable margin above it.",
      difficulty: 2,
    },
    {
      id: "nav8-p-night-total",
      format: "numeric",
      conceptIds: ["fuel-required", "vfr-fuel-reserves"],
      prompt:
        "A night VFR flight in the example trainer has an estimated time en route of 1 h 30 min. What is the minimum fuel needed at takeoff, including the night reserve? Give your answer in gallons.",
      given: [
        { label: "Time en route", value: "1 h 30 min" },
        { label: "Fuel burn", value: "8 gph" },
        { label: "Reserve", value: "45 min at normal cruise (night VFR)" },
        { label: "Taxi and climb allowance", value: "Not included (simplified)" },
      ],
      answer: 18,
      tolerance: 0.5,
      unit: "gal",
      explanation: "Trip fuel: 1.5 × 8 = 12 gal. Night reserve: 0.75 × 8 = 6 gal. Total: 12 + 6 = 18 gal.",
      difficulty: 3,
    },
  ],
};

export default lesson;
