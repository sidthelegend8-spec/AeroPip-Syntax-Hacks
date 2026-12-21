import { PHAK } from "../../references";

const lesson = {
  id: "distance-speed-and-time",
  subjectId: "navigation",
  order: 7,
  title: "Distance, Speed, and Time",
  summary: "Use distance, speed and time to work out how long a flight will take.",
  objective:
    "Use distance = speed × time to find time en route from groundspeed, measure groundspeed between two checkpoints, and keep units consistent.",
  estimatedMinutes: 8,
  concepts: [
    {
      id: "dst-relationship",
      label: "Distance, speed, and time",
      description: "Distance equals speed multiplied by time, so knowing any two lets you find the third.",
    },
    {
      id: "time-en-route",
      label: "Calculating time en route",
      description:
        "Time en route equals distance divided by groundspeed, which gives hours that you multiply by 60 to get minutes.",
    },
    {
      id: "groundspeed-from-checkpoints",
      label: "Groundspeed from checkpoints",
      description: "Timing the flight between two checkpoints a known distance apart gives your actual groundspeed.",
    },
    {
      id: "unit-consistency",
      label: "Keeping units consistent",
      description:
        "Nautical miles go with knots, statute miles go with miles per hour, and hours and minutes must be converted correctly.",
    },
  ],
  references: [{ ...PHAK, section: "Chapter 16: Navigation" }],
  steps: [
    {
      type: "concept",
      id: "one-simple-rule",
      title: "Distance, speed and time",
      body: [
        "Three quantities are tied together by one simple rule: **distance = speed × time**. Fly at 100 kt for 2 hours and you cover 200 NM.",
        "Rearrange the rule and you can find whichever one is missing. **Time = distance ÷ speed**, and **speed = distance ÷ time**. If you know any two, you can always work out the third.",
      ],
      callouts: [
        {
          kind: "note",
          text: "Pilots often solve these with an E6B flight computer or an app, but the math is the same. A quick mental estimate is a great way to catch a typing mistake.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav7-time-formula",
        format: "multiple-choice",
        conceptIds: ["dst-relationship"],
        prompt: "You know the distance of a leg and your groundspeed. Which calculation gives the time?",
        options: [
          { id: "d-over-s", text: "Distance ÷ groundspeed" },
          {
            id: "d-times-s",
            text: "Distance × groundspeed",
            feedback: "Multiplying distance by speed does not give a time. It is speed × time that gives distance.",
          },
          {
            id: "s-over-d",
            text: "Groundspeed ÷ distance",
            feedback: "This is upside down. It would give a shorter time for a longer trip.",
          },
        ],
        answer: "d-over-s",
        explanation:
          "Time = distance ÷ speed. A longer distance takes more time, and a faster groundspeed takes less, which is exactly what this formula does.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "time-uses-groundspeed",
      title: "Time en route uses groundspeed",
      body: [
        "**Estimated time en route (ETE)** is the time it takes to fly a leg. Find it with **time = distance ÷ groundspeed**. Use groundspeed, not airspeed, because the wind changes how fast you actually cover the ground.",
        "The answer comes out in **hours**. Multiply by 60 to get minutes: 0.5 h × 60 = 30 min.",
      ],
      callouts: [
        {
          kind: "example",
          title: "A 50 NM leg",
          text: "At a groundspeed of 100 kt, a 50 NM leg takes 50 ÷ 100 = 0.5 h. Multiply by 60: 0.5 × 60 = 30 min.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav7-airspeed-or-groundspeed",
        format: "true-false",
        conceptIds: ["time-en-route"],
        prompt: "To find time en route, you divide the distance by your true airspeed.",
        answer: false,
        explanation:
          "False. Divide by groundspeed. True airspeed is your speed through the air, but the wind changes your speed over the ground, and that is what sets the time.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "same-trip-different-wind",
      title: "Same trip, different wind",
      body: [
        "In PilotPip's fictional training area, **Alder Field (ALD) to Fairhaven (FHV)** is 80.2 NM on a true course of 356°, almost due north. The example trainer cruises at 105 kt true airspeed.",
        "With calm wind, groundspeed equals true airspeed: 80.2 ÷ 105 = 0.76 h, about **46 min**. With a wind from 360° at 20 kt, nearly a direct headwind, groundspeed drops to about 105 - 20 = 85 kt: 80.2 ÷ 85 = 0.94 h, about **57 min**.",
        "Same distance, same airplane, 11 more minutes. That is why time is always worked out from groundspeed.",
      ],
      visual: {
        name: "route-map",
        props: { from: "ALD", to: "FHV" },
        alt: "Map of the fictional PilotPip training area with a route drawn north from Alder Field to Fairhaven.",
      },
    },
    {
      type: "question",
      question: {
        id: "nav7-ete-90nm",
        format: "numeric",
        conceptIds: ["time-en-route"],
        prompt: "How long will a 90 NM leg take at a groundspeed of 120 kt? Give your answer in whole minutes.",
        given: [
          { label: "Distance", value: "90 NM" },
          { label: "Groundspeed", value: "120 kt" },
        ],
        answer: 45,
        tolerance: 1,
        unit: "min",
        explanation: "90 ÷ 120 = 0.75 h, and 0.75 × 60 = 45 min.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "measure-groundspeed",
      title: "Measure groundspeed in flight",
      body: [
        "Once airborne, you can measure your real groundspeed. Note the time as you pass one **checkpoint**, then again as you pass the next. Divide the distance between them by the time taken.",
        "Short legs are easiest in minutes: **groundspeed = distance ÷ minutes × 60**. If you cover 12 NM in 6 min, that is 2 NM per minute, and 2 × 60 = **120 kt**.",
        "Then compare it with your plan. A groundspeed lower than planned means a stronger headwind, a later arrival and more fuel used, so update your estimates.",
      ],
      callouts: [
        {
          kind: "simplified",
          text: "These examples treat groundspeed as steady along a leg. In real flight the wind changes with time and place, so pilots keep checking groundspeed at each checkpoint.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav7-checkpoint-groundspeed",
        format: "numeric",
        conceptIds: ["groundspeed-from-checkpoints"],
        prompt:
          "You pass one checkpoint at 10:14 and the next, 15 NM farther along your course, at 10:24. What is your groundspeed? Round to the nearest knot.",
        given: [
          { label: "Distance between checkpoints", value: "15 NM" },
          { label: "Time at first checkpoint", value: "10:14" },
          { label: "Time at second checkpoint", value: "10:24" },
        ],
        answer: 90,
        tolerance: 2,
        unit: "kt",
        explanation: "10:14 to 10:24 is 10 min. 15 NM ÷ 10 min = 1.5 NM per minute, and 1.5 × 60 = 90 kt.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "keep-units-matched",
      title: "Keep your units matched",
      body: [
        "Mixing units is one of the easiest ways to get a wrong answer. Use **nautical miles with knots** (a knot is one nautical mile per hour) and **statute miles with miles per hour**. One nautical mile is about 1.15 statute miles.",
        "Watch the time units too. Distance ÷ speed gives **hours**, so multiply by 60 for minutes. To turn minutes into hours, divide by 60: 45 min is 0.75 h.",
      ],
      callouts: [
        {
          kind: "note",
          text: "Aeronautical charts, winds aloft forecasts and most airspeed indicators use nautical miles and knots. Some older airplanes show airspeed in miles per hour, so always check which unit you are reading.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav7-match-hours-minutes",
        format: "match",
        conceptIds: ["unit-consistency"],
        prompt: "Match each time in hours with the same time in minutes.",
        pairs: [
          { id: "tenth", term: "0.1 h", definition: "6 min" },
          { id: "quarter", term: "0.25 h", definition: "15 min" },
          { id: "three-quarters", term: "0.75 h", definition: "45 min" },
          { id: "one-point-two", term: "1.2 h", definition: "72 min" },
        ],
        explanation:
          "Multiply hours by 60 to get minutes. For example, 1.2 h × 60 = 72 min, which is 1 hour and 12 minutes, not 1 hour and 20 minutes.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "nav7-slower-than-planned",
        format: "scenario",
        conceptIds: ["groundspeed-from-checkpoints", "time-en-route"],
        scenario:
          "Sam planned the fictional training-area flight from Alder Field (ALD) to Fairhaven (FHV), 80.2 NM, at a groundspeed of 105 kt, for an ETE of 46 min. After the first 20 NM, timing between checkpoints shows a groundspeed of only 85 kt.",
        prompt: "What should Sam do about the remaining 60 NM?",
        options: [
          { id: "recalculate", text: "Recalculate with 85 kt, about 42 more minutes, and recheck the fuel" },
          {
            id: "keep-plan",
            text: "Keep the 46-minute plan, because the airspeed indicator still shows normal cruise",
            feedback:
              "The airspeed indicator shows speed through the air. The wind has lowered Sam's speed over the ground, so the old time is no longer right.",
          },
          {
            id: "hope",
            text: "Use 105 kt for the rest, because the headwind will probably die down",
            feedback:
              "Plan with what you have measured. Hoping the wind changes is not a plan, and it could leave Sam short of fuel.",
          },
        ],
        answer: "recalculate",
        explanation:
          "60 NM ÷ 85 kt = 0.71 h, about 42 min. Updating the estimate early lets Sam confirm that the fuel still covers the trip plus the reserve.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "nav7-p-distance-covered",
      format: "numeric",
      conceptIds: ["dst-relationship"],
      prompt: "You fly for 40 min at a groundspeed of 105 kt. How far do you travel? Give a whole number of nautical miles.",
      given: [
        { label: "Time", value: "40 min" },
        { label: "Groundspeed", value: "105 kt" },
      ],
      answer: 70,
      tolerance: 1,
      unit: "NM",
      explanation: "Convert the time to hours first: 40 ÷ 60 = 0.67 h. Then distance = 105 × 40 ÷ 60 = 70 NM.",
      difficulty: 1,
    },
    {
      id: "nav7-p-knots-go-with-nm",
      format: "multiple-choice",
      conceptIds: ["unit-consistency"],
      prompt: "Your chart distance is in nautical miles. Which speed unit should you use with it?",
      options: [
        { id: "knots", text: "Knots" },
        {
          id: "mph",
          text: "Miles per hour",
          feedback: "Miles per hour goes with statute miles. Mixing the two gives an answer about 15% off.",
        },
        {
          id: "fpm",
          text: "Feet per minute",
          feedback: "Feet per minute is used for climb and descent rates, not for speed along a route.",
        },
      ],
      answer: "knots",
      explanation: "A knot is one nautical mile per hour, so nautical miles and knots work together without any conversion.",
      difficulty: 1,
    },
    {
      id: "nav7-p-checkpoints-measure",
      format: "true-false",
      conceptIds: ["groundspeed-from-checkpoints"],
      prompt: "Timing your flight between two checkpoints measures your true airspeed.",
      answer: false,
      explanation:
        "False. Checkpoints are fixed on the ground, so timing between them measures groundspeed, your speed over the ground including the effect of the wind.",
      difficulty: 1,
    },
    {
      id: "nav7-p-groundspeed-9nm",
      format: "numeric",
      conceptIds: ["groundspeed-from-checkpoints"],
      prompt:
        "You cover the 9 NM between two checkpoints in 5 min. What is your groundspeed? Round to the nearest knot.",
      given: [
        { label: "Distance between checkpoints", value: "9 NM" },
        { label: "Time between checkpoints", value: "5 min" },
      ],
      answer: 108,
      tolerance: 2,
      unit: "kt",
      explanation: "9 NM ÷ 5 min = 1.8 NM per minute, and 1.8 × 60 = 108 kt.",
      difficulty: 2,
    },
    {
      id: "nav7-p-bch-dnm-time",
      format: "numeric",
      conceptIds: ["time-en-route"],
      prompt:
        "In the fictional training area, Birch Point (BCH) to Dunmore Regional (DNM) is 58.5 NM. With the example wind of 180° at 10 kt, the groundspeed is 114 kt. What is the time en route? Round to the nearest minute.",
      given: [
        { label: "Distance", value: "58.5 NM" },
        { label: "Groundspeed", value: "114 kt" },
      ],
      answer: 31,
      tolerance: 1,
      unit: "min",
      explanation:
        "58.5 ÷ 114 = 0.51 h, and 0.51 × 60 is about 31 min. The south wind is mostly behind you on this northbound leg, so the trip is quicker than in calm air.",
      difficulty: 2,
    },
    {
      id: "nav7-p-hours-not-minutes",
      format: "multiple-choice",
      conceptIds: ["time-en-route", "unit-consistency"],
      prompt:
        "Fairhaven (FHV) to Dunmore Regional (DNM) in the fictional training area is 67.3 NM. With calm wind the groundspeed is 105 kt. A student divides 67.3 by 105 and gets 0.64. Which statement is correct?",
      options: [
        { id: "38-min", text: "0.64 is in hours, so the trip takes about 38 min" },
        {
          id: "64-min",
          text: "The trip takes 64 min",
          feedback: "0.64 is a fraction of an hour, not a number of minutes. Multiply it by 60 to get minutes.",
        },
        {
          id: "6-min",
          text: "The trip takes about 6 min",
          feedback: "That would mean flying 67 NM in 6 minutes, over 600 kt. Multiply 0.64 h by 60 instead.",
        },
      ],
      answer: "38-min",
      explanation: "Distance ÷ groundspeed gives hours. 0.64 h × 60 = 38.4, so the trip takes about 38 min.",
      difficulty: 3,
    },
  ],
};

export default lesson;
