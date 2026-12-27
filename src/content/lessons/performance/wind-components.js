import { ACS_PRIVATE, AFH, AIM, PHAK } from "../../references";
import { EXAMPLE_NOTICE } from "@/lib/performance/example-airplane";

const WIND_ALT =
  "Top view of a runway with a wind arrow at an angle to it. The wind is split into a part along the runway and a part across it, drawn as a right triangle.";

const lesson = {
  id: "wind-components",
  subjectId: "performance",
  order: 7,
  title: "Wind Components",
  summary: "Split the wind into a headwind and a crosswind, and compare the crosswind with what the airplane has shown it can handle.",
  objective:
    "Find the angle between the wind and the runway, work out the headwind (or tailwind) and crosswind components, choose the best runway, and compare the crosswind with the airplane's maximum demonstrated crosswind.",
  estimatedMinutes: 11,
  concepts: [
    {
      id: "wind-angle",
      label: "Wind angle",
      description:
        "The difference between the direction the wind blows from and the runway's direction. A runway's number is its magnetic direction divided by 10.",
    },
    {
      id: "headwind-component",
      label: "Headwind component",
      description:
        "The part of the wind blowing straight down the runway toward you: the wind speed times the cosine of the wind angle. Past 90° it becomes a tailwind.",
    },
    {
      id: "crosswind-component",
      label: "Crosswind component",
      description:
        "The part of the wind blowing straight across the runway: the wind speed times the sine of the wind angle. Use the gust speed when the wind is gusty.",
    },
    {
      id: "demonstrated-crosswind",
      label: "Demonstrated crosswind",
      description:
        "The highest crosswind shown to be safely controllable during the airplane's flight tests, published in its flight manual. Pilots plan to stay below it, and below their own limits.",
    },
  ],
  references: [
    { ...AFH, section: "Chapter 9: Approaches and Landings (Crosswind Approach and Landing; Maximum Safe Crosswind Velocities)" },
    { ...PHAK, section: "Chapter 11: Aircraft Performance (Crosswind and Headwind Component Chart)" },
    { ...AIM, section: "Chapter 2, Section 3, 2-3-3: Runway Designators" },
    { ...AIM, section: "Chapter 7, Section 1: Key to TAF and METAR (wind direction in degrees true)" },
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task F: Performance and Limitations" },
  ],
  steps: [
    {
      type: "concept",
      id: "splitting-wind",
      title: "Two parts of every wind",
      body: [
        "The wind rarely blows straight down the runway. Pilots split it into two parts, called **components**.",
        "The **headwind component** blows along the runway, into your face. It is your friend: it shortens takeoffs and landings. If the wind comes from behind, this part is a **tailwind**, which lengthens them.",
        "A **crosswind** is wind that blows across the runway. The part that blows straight across is the **crosswind component**. It pushes the airplane sideways, so the pilot must hold a correction all the way to touchdown. Every airplane has a crosswind it has been shown to handle, and skill decides the rest.",
      ],
      visual: { name: "wind-components", props: {}, alt: `${WIND_ALT} Wind from 030° at 20 kt on runway 36: headwind 17 kt and crosswind 10 kt from the right.` },
    },
    {
      type: "concept",
      id: "wind-angle",
      title: "The wind angle",
      body: [
        "A runway's number is its **magnetic** direction divided by 10 and rounded. **Runway 27** points about 270°, and **runway 9** points about 090°.",
        "The **wind angle** is the difference between the direction the wind comes **from** and the runway's direction. A wind from 310° on runway 27 is 40° off the runway, coming from the right.",
        "Watch which kind of north the wind uses. **Written** reports such as METARs and TAFs give the wind in degrees **true**. The **tower** and **ATIS** broadcasts give it in degrees **magnetic**, to match the runways. Near the airport, the spoken wind is the one to compare directly with the runway number.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Example data, not live weather",
          text: "Tower at fictional Alder Field: wind 310 at 16, runway 27. The wind angle is 310 − 270 = 40°, from the right.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf7-wind-angle",
        format: "numeric",
        conceptIds: ["wind-angle"],
        prompt: "The tower reports the wind from 340° and you are lined up on runway 31. How many degrees is the wind off the runway?",
        given: [
          { label: "Runway", value: "31 (about 310°)" },
          { label: "Wind", value: "From 340°" },
        ],
        answer: 30,
        tolerance: 1,
        unit: "degrees",
        explanation: "Runway 31 points about 310°. The wind angle is 340 − 310 = 30°, coming from the right.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "headwind",
      title: "The headwind component",
      body: [
        "The headwind component is the **wind speed × the cosine of the wind angle**. You do not need a calculator: a few fractions are enough.",
        "At **30°** off the runway, about **90%** of the wind is headwind. At **45°**, about **70%**. At **60°**, about **50%**. At **90°**, none of it.",
        "Once the wind angle passes **90°**, the wind is behind you and the component becomes a **tailwind**. That is a sign to look for a runway pointing the other way.",
      ],
      callouts: [
        {
          kind: "simplified",
          text: "These fractions are rounded. Flight manuals include a wind component chart, and flight computers and apps give the exact values.",
        },
        {
          kind: "example",
          text: "Wind 310 at 16 on runway 27: 40° off. The headwind is 16 × cos 40° ≈ 16 × 0.77 ≈ 12 kt.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf7-headwind",
        format: "numeric",
        conceptIds: ["headwind-component"],
        prompt: "On runway 9 (090°), the wind is from 150° at 12 kt. What is the headwind component, to the nearest knot?",
        given: [
          { label: "Runway", value: "9 (about 090°)" },
          { label: "Wind", value: "150° at 12 kt" },
        ],
        answer: 6,
        tolerance: 1,
        unit: "kt",
        explanation: "The wind is 150 − 90 = 60° off the runway. At 60°, about half the wind is headwind: 12 × 0.5 = 6 kt.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "crosswind",
      title: "The crosswind component",
      body: [
        "The crosswind component is the **wind speed × the sine of the wind angle**. The fractions run the other way: at **30°**, about **50%** of the wind is crosswind. At **45°**, about **70%**. At **60°**, about **90%**. At **90°**, all of it.",
        "Pilots often use the **clock method** as a quick check: think of the wind angle as minutes on a clock. 15 minutes is a quarter of an hour, so 15° gives about a quarter of the wind as crosswind. 30° gives half, 45° gives three quarters, and 60° or more gives all of it.",
        "When the wind is **gusty**, work out the crosswind with the **gust** speed. That is what you will have to handle at the worst moment.",
      ],
      callouts: [
        {
          kind: "simplified",
          text: "The clock method slightly overestimates the crosswind at 45° and 60°, which keeps you on the safe side.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf7-crosswind",
        format: "numeric",
        conceptIds: ["crosswind-component"],
        prompt: "Same runway and wind: runway 9, wind from 150° at 12 kt. What is the crosswind component, to the nearest knot?",
        given: [
          { label: "Runway", value: "9 (about 090°)" },
          { label: "Wind", value: "150° at 12 kt" },
        ],
        answer: 10,
        tolerance: 1,
        unit: "kt",
        explanation:
          "At 60° off the runway, about 90% of the wind is crosswind: 12 × 0.87 ≈ 10 kt, from the right. The clock method gives the whole 12 kt, a little on the safe side.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "pf7-identify-crosswind",
        format: "identify",
        conceptIds: ["crosswind-component"],
        prompt: "Tap the crosswind component: the part of the wind that blows straight across the runway.",
        visual: { name: "wind-components", props: { showLabels: false, showValues: false }, alt: WIND_ALT },
        answer: "crosswind",
        explanation:
          "The crosswind is the side of the triangle at right angles to the runway. The side parallel to the runway is the headwind, and the long side is the wind itself.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "pf7-best-runway",
        format: "multiple-choice",
        conceptIds: ["wind-angle", "headwind-component"],
        prompt: "Fictional Fairhaven has runways 9/27 and 18/36. The wind is from 200° at 15 kt. Which runway gives the most headwind and the least crosswind?",
        options: [
          { id: "rwy-18", text: "Runway 18" },
          {
            id: "rwy-27",
            text: "Runway 27",
            feedback: "Runway 27 is 70° off the wind, so most of the wind is crosswind: about 14 kt.",
          },
          {
            id: "rwy-36",
            text: "Runway 36",
            feedback: "Runway 36 points almost straight away from the wind, which gives a 14 kt tailwind.",
          },
        ],
        answer: "rwy-18",
        explanation:
          "Runway 18 points 180°, only 20° from the wind. That gives about 14 kt of headwind and only about 5 kt of crosswind. Pick the runway that points most nearly into the wind.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "demonstrated",
      title: "The demonstrated crosswind",
      body: [
        "Before an airplane is certificated, test pilots must show that it can be controlled in a 90° crosswind of at least **0.2 times its stall speed** in the landing configuration, without exceptional skill. The highest crosswind they demonstrated is published in the flight manual as the **maximum demonstrated crosswind component**, and on a placard in airplanes certificated after May 3, 1962.",
        "In many flight manuals it is **not stated as a limit**, but the FAA lists landing in crosswinds above it as a common error. It is the most the airplane was shown to handle, flown by an expert. Treat it as a ceiling, and set a lower **personal limit** while you are learning.",
        "If the crosswind on the planned runway is too strong, choose a runway more nearly into the wind, or go to another airport.",
      ],
      callouts: [
        {
          kind: "example",
          text: `The example trainer's maximum demonstrated crosswind is 15 kt. ${EXAMPLE_NOTICE}`,
        },
        {
          kind: "safety",
          text: "Gusty crosswinds are the hardest. Use the gust speed to work out the crosswind, and add margin for your own experience.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf7-too-much",
        format: "scenario",
        conceptIds: ["demonstrated-crosswind", "crosswind-component"],
        scenario: `You plan to land the example trainer on runway 18 at fictional Birch Point, the only runway there. The airport's automated weather gives the wind as 120° at 20 kt. Example data, not live weather. ${EXAMPLE_NOTICE}`,
        prompt: "What should you do?",
        options: [
          { id: "divert", text: "Go to an airport with a runway more nearly into the wind, because the crosswind is about 17 kt" },
          {
            id: "land",
            text: "Land on runway 18, because 60° off the runway is mostly headwind",
            feedback: "At 60° the wind is mostly crosswind: 20 × 0.87 ≈ 17 kt, which is more than the airplane's 15 kt demonstrated crosswind.",
          },
          {
            id: "faster",
            text: "Land on runway 18 a little faster than usual to cancel out the crosswind",
            feedback: "Extra speed does not remove a crosswind, and it lengthens the landing. The crosswind is still above what the airplane was shown to handle.",
          },
        ],
        answer: "divert",
        explanation:
          "The wind is 180 − 120 = 60° off the runway, so the crosswind is about 20 × 0.87 ≈ 17 kt from the left, beyond the 15 kt demonstrated value. With no other runway here, the safe choice is an airport whose runway points more nearly into the wind.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "pf7-p-clock",
      format: "multiple-choice",
      conceptIds: ["crosswind-component", "wind-angle"],
      prompt: "The wind is 30° off the runway at 16 kt. Using the clock method, about how strong is the crosswind?",
      options: [
        { id: "half", text: "About 8 kt, half the wind" },
        {
          id: "all",
          text: "About 16 kt, all of the wind",
          feedback: "All of the wind is crosswind only at 60° or more off the runway. At 30°, it is about half.",
        },
        {
          id: "quarter",
          text: "About 4 kt, a quarter of the wind",
          feedback: "A quarter matches 15° off the runway. At 30°, think half an hour: half the wind.",
        },
      ],
      answer: "half",
      explanation: "30° is like 30 minutes, half an hour, so about half the wind is crosswind: 16 × 0.5 = 8 kt.",
      difficulty: 2,
    },
    {
      id: "pf7-p-tailwind",
      format: "true-false",
      conceptIds: ["headwind-component"],
      prompt: "On runway 9 (090°), a wind from 250° gives you a headwind.",
      answer: false,
      explanation:
        "A wind from 250° is 160° off a runway pointing 090°, so it blows mostly from behind: a tailwind of about 9 kt for a 10 kt wind. Runway 27 would turn it into a headwind.",
      difficulty: 2,
    },
    {
      id: "pf7-p-true-magnetic",
      format: "multiple-choice",
      conceptIds: ["wind-angle"],
      prompt: "Which wind report gives the direction in degrees magnetic, ready to compare with the runway numbers?",
      options: [
        { id: "atis", text: "The ATIS broadcast or the tower" },
        {
          id: "metar",
          text: "The written METAR",
          feedback: "Written reports like the METAR and TAF give the wind direction in degrees true.",
        },
        {
          id: "taf",
          text: "The written TAF",
          feedback: "TAFs, like METARs, give the wind in degrees true.",
        },
      ],
      answer: "atis",
      explanation:
        "Spoken winds from the ATIS and the tower are magnetic, matching the runways. Written METARs and TAFs are true, which can differ by several degrees where the magnetic variation is large.",
      difficulty: 3,
    },
    {
      id: "pf7-p-gust",
      format: "numeric",
      conceptIds: ["crosswind-component"],
      prompt: "On runway 36, the wind is from 060° at 12 kt, gusting to 20 kt. Using the gust speed, what is the crosswind component, to the nearest knot?",
      given: [
        { label: "Runway", value: "36 (about 360°)" },
        { label: "Wind", value: "060° at 12 kt, gusts 20 kt" },
      ],
      answer: 17,
      tolerance: 1,
      unit: "kt",
      explanation: "The wind is 60° off the runway. Using the 20 kt gust: 20 × 0.87 ≈ 17 kt of crosswind from the right, more than the example trainer's 15 kt demonstrated value.",
      difficulty: 3,
    },
    {
      id: "pf7-p-demonstrated",
      format: "multiple-choice",
      conceptIds: ["demonstrated-crosswind"],
      prompt: "What is an airplane's maximum demonstrated crosswind component?",
      options: [
        { id: "tested", text: "The strongest crosswind shown to be controllable in the airplane's flight tests" },
        {
          id: "breaks",
          text: "The crosswind at which the landing gear will break",
          feedback: "It is about control in flight tests, not about the strength of the landing gear.",
        },
        {
          id: "law",
          text: "A legal limit that no pilot may ever exceed in any airplane",
          feedback: "In many flight manuals it is not stated as a limit. It is still the most the airplane was shown to handle, so pilots plan to stay below it.",
        },
      ],
      answer: "tested",
      explanation:
        "Test pilots show the airplane can be controlled in crosswinds up to at least 0.2 times its stall speed. The highest value they demonstrated is published in the flight manual, and wise pilots stay below it.",
      difficulty: 2,
    },
    {
      id: "pf7-p-straight-across",
      format: "numeric",
      conceptIds: ["headwind-component"],
      prompt: "The wind is from 270° at 14 kt and you are using runway 18. What is the headwind component?",
      given: [
        { label: "Runway", value: "18 (about 180°)" },
        { label: "Wind", value: "270° at 14 kt" },
      ],
      answer: 0,
      tolerance: 1,
      unit: "kt",
      explanation: "The wind is 90° off the runway, straight across it. There is no headwind at all, and the whole 14 kt is crosswind.",
      difficulty: 1,
    },
  ],
};

export default lesson;
