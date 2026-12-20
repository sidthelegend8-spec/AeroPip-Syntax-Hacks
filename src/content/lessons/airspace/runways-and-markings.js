import { AIM, PHAK } from "../../references";

const lesson = {
  id: "runways-and-markings",
  subjectId: "airspace",
  order: 6,
  title: "Runways and Markings",
  summary: "Read runway numbers and the white and yellow paint that tells you where to land, where not to, and where to stop.",
  objective:
    "Work out a runway number from its magnetic direction, identify threshold, aiming point, touchdown zone and centerline markings, explain how the pavement before a displaced threshold and a blast pad may be used, and stop correctly at runway hold-short markings.",
  estimatedMinutes: 8,
  concepts: [
    {
      id: "runway-numbers",
      label: "Runway numbers",
      description:
        "A runway number is its magnetic direction rounded to the nearest 10 degrees with the last zero dropped, so the two ends differ by 18.",
    },
    {
      id: "runway-markings",
      label: "Threshold, aiming point and touchdown zone",
      description:
        "White runway markings show where the landing part of the runway begins, a dashed centerline, an aiming point about 1,000 ft in, and touchdown zone bars in 500 ft steps.",
    },
    {
      id: "displaced-threshold",
      label: "Displaced thresholds and blast pads",
      description:
        "Pavement before a displaced threshold, marked with white arrows, may be used for takeoff and for rollout from the other direction but not for touching down; yellow chevrons mark pavement that is not usable at all.",
    },
    {
      id: "hold-short-markings",
      label: "Hold-short markings",
      description:
        "Runway holding position markings are four yellow lines, two solid and two dashed. You stop on the solid side, and at a towered airport you need a clearance to cross.",
    },
  ],
  references: [
    { ...AIM, section: "Chapter 2, Section 3: Airport Marking Aids and Signs (2-3-2, 2-3-3 and 2-3-5)" },
    { ...PHAK, section: "Chapter 14: Airport Operations, Airport Markings and Signs" },
  ],
  steps: [
    {
      type: "concept",
      id: "runway-numbers",
      title: "Reading runway numbers",
      body: [
        "Runways are laid out to suit the local winds, and each end has a number. The **runway number** is the runway's **magnetic direction**, measured clockwise from magnetic north, **rounded to the nearest 10 degrees** with the last zero dropped. Each end is numbered for the direction you face when you land or take off from it.",
        "A runway that points 268° magnetic is **Runway 27**. Turn around, and the same pavement points 088°, so the other end is **Runway 9**. The two ends always differ by **18**, because they point 180 degrees apart.",
        "Some airports have two or three **parallel runways** pointing the same way. A letter tells them apart: **L** and **R** for two, and **L**, **C** and **R** for three, as in 36L, 36C and 36R.",
      ],
      visual: {
        name: "runway-markings",
        props: { highlight: "runway-number", showLabels: true },
        alt: "Top view of the end of Runway 27 with its labeled markings; the runway number 27 is highlighted.",
      },
      callouts: [
        {
          kind: "example",
          title: "Working out a number",
          text: "A runway points 044° magnetic. Rounded to the nearest 10°, that is 040°. Drop the zero and it is Runway 4. The other end points 224°, which rounds to 220°, so it is Runway 22. Together, the runway is called 4-22.",
        },
        {
          kind: "simplified",
          title: "About our runway drawing",
          text: "The runway pictures in this app are simplified, fictional teaching drawings and not to scale. Real runways can have more or fewer markings than shown.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as6-heading-runway-27",
        format: "numeric",
        conceptIds: ["runway-numbers"],
        prompt:
          "You line up on Runway 27 for takeoff. About what magnetic heading should your heading indicator show? Enter the number of degrees.",
        given: [{ label: "Runway", value: "27" }],
        answer: 270,
        tolerance: 5,
        unit: "°",
        explanation:
          "Add back the zero: Runway 27 points about 270° magnetic. Because the number is rounded to the nearest 10°, the real direction is within about 5° of that.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "runway-markings",
      title: "Markings on the runway",
      body: [
        "**Runway markings are white.** Taxiway markings, hold-short markings and markings for areas airplanes should not use are **yellow**, even when they are painted on a runway. That color code tells you at a glance what kind of pavement you are on.",
        "**Threshold markings** are a row of long stripes, side by side, across the start of the runway. They show where the part of the runway available for landing begins. A dashed **centerline** of evenly spaced stripes and gaps runs down the middle to help you line up.",
        "On many runways, two broad stripes, one on each side of the centerline, mark the **aiming point**, about **1,000 ft** from the landing threshold. Some runways also have **touchdown zone markings**: pairs of bars, in groups of one, two or three, that mark distance down the runway in **500 ft** steps.",
      ],
      visual: {
        name: "runway-markings",
        props: { highlight: "aiming-point", showLabels: true },
        alt: "Top view of the runway end with labeled markings; the aiming point stripes on each side of the centerline are highlighted.",
      },
      callouts: [
        {
          kind: "example",
          title: "Using the markings to land",
          text: "On final approach, a pilot keeps the airplane lined up with the dashed centerline and aims past the threshold markings. After touchdown, the touchdown zone bars help show how far down the runway the airplane has gone, 500 ft at a time.",
        },
        {
          kind: "simplified",
          text: "Which markings you see depends on the runway. A basic VFR runway may have only its numbers and a centerline, while runways used for instrument approaches add more.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as6-identify-aiming-point",
        format: "identify",
        conceptIds: ["runway-markings"],
        prompt: "Select the aiming point markings.",
        visual: {
          name: "runway-markings",
          props: { showLabels: false },
          alt: "Top view of a runway end with unlabeled markings and a taxiway joining from the side. Each marking can be selected.",
        },
        answer: "aiming-point",
        explanation:
          "The aiming point is the pair of broad white stripes, one on each side of the centerline, about 1,000 ft from the landing threshold.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "as6-match-markings",
        format: "match",
        conceptIds: ["runway-markings", "displaced-threshold"],
        prompt: "Match each marking with what it tells you.",
        pairs: [
          { id: "threshold", term: "Threshold markings", definition: "Where the part of the runway available for landing begins" },
          { id: "aiming", term: "Aiming point", definition: "Two broad stripes about 1,000 ft from the landing threshold" },
          { id: "touchdown", term: "Touchdown zone markings", definition: "Pairs of bars that mark distance in 500 ft steps" },
          { id: "centerline", term: "Centerline", definition: "Evenly spaced stripes that help you line up" },
          { id: "arrows", term: "White arrows along the centerline", definition: "Pavement before a displaced threshold" },
        ],
        explanation:
          "All of these are white because they are runway markings. Each one helps a different part of the landing: lining up, aiming, judging distance and knowing where landing may begin.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "displaced-threshold",
      title: "Displaced thresholds and blast pads",
      body: [
        "Sometimes the threshold is placed some distance down the runway instead of at the start of the pavement. This is a **displaced threshold**. A 10 ft wide white **threshold bar** crosses the runway there, and **white arrows** along the centerline point toward it.",
        "The pavement before a displaced threshold is still runway. You may use it to **taxi**, to **take off** in either direction, and for the **rollout** after landing from the **opposite direction**. You may **not touch down** on it when landing toward the threshold.",
        "Pavement in line with the runway that is not usable, such as a **blast pad** or **stopway**, is marked with **yellow chevrons**, large V shapes. It is not for normal landing, takeoff or taxiing. A yellow **demarcation bar** separates it from a runway with a displaced threshold.",
      ],
      visual: {
        name: "runway-markings",
        props: { highlight: "displaced-threshold", showLabels: true },
        alt: "Top view of the runway end with labeled markings; the displaced threshold area with white arrows is highlighted.",
      },
      callouts: [
        {
          kind: "safety",
          title: "Less room to land",
          text: "A displaced threshold shortens the runway available for landing in that direction. Plan your landing with the shorter distance in mind.",
        },
        {
          kind: "note",
          title: "Relocated is different",
          text: "During construction, a threshold may be relocated instead. The closed pavement before a relocated threshold cannot be used for takeoff or landing in either direction. The airport should publish a NOTAM about it.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as6-displaced-takeoff",
        format: "scenario",
        conceptIds: ["displaced-threshold"],
        scenario:
          "Riley is departing from Runway 27 at a fictional airport. The first 600 ft of the runway has white arrows along the centerline leading to a white bar across the runway. There are no chevrons.",
        prompt: "May Riley begin the takeoff roll on the arrows, at the very start of the runway?",
        options: [
          { id: "yes-takeoff", text: "Yes. Pavement before a displaced threshold may be used for takeoff" },
          {
            id: "no-closed",
            text: "No. The pavement before the white bar is closed to all use",
            feedback: "That describes a relocated threshold or a closed area. White arrows mark a displaced threshold, which may be used for takeoff.",
          },
          {
            id: "no-landing-only",
            text: "No. That pavement is only for landing airplanes to touch down on",
            feedback: "It is the other way around. Airplanes landing toward the threshold may not touch down on the arrows.",
          },
          {
            id: "no-chevrons",
            text: "No. It is a blast pad, so no one may use it",
            feedback: "Blast pads are marked with yellow chevrons. White arrows mean usable runway before a displaced threshold.",
          },
        ],
        answer: "yes-takeoff",
        explanation:
          "The area before a displaced threshold is available for takeoff in either direction, and starting at the very beginning gives Riley the most runway. Only touching down there, when landing toward the threshold, is not allowed.",
        difficulty: 3,
      },
    },
    {
      type: "concept",
      id: "hold-short-markings",
      title: "Hold-short markings",
      body: [
        "Where a taxiway meets a runway, **runway holding position markings**, often called **hold-short lines**, show where you must stop. They are **four yellow lines** across the taxiway: **two solid** and **two dashed**. The **solid lines are always on the side where you hold**.",
        "Approaching a runway, you meet the solid lines first. Stop so that **no part of the airplane** crosses them. At an airport with an operating **control tower**, you may not cross without an **ATC clearance**. At an airport without one, cross only after making sure no aircraft, vehicles or people are on the runway or about to use it, including airplanes on final approach.",
        "Leaving a runway after landing, you meet the **dashed** lines first. You are **not clear of the runway** until the **whole airplane** has crossed all four lines. You do not need a clearance to cross them on the way off the runway.",
      ],
      visual: {
        name: "runway-markings",
        props: { highlight: "hold-short", showLabels: true },
        alt: "Top view of the runway end with labeled markings; the yellow hold-short lines across the taxiway are highlighted.",
      },
      callouts: [
        {
          kind: "example",
          title: "Hold short of Runway 27",
          text: "Taxiing toward Runway 27 at a towered airport, you hear the controller say: hold short of Runway 27. You stop with the whole airplane behind the solid yellow lines and wait for a clearance to cross or to take off.",
        },
        {
          kind: "safety",
          title: "Stop if unsure",
          text: "Crossing a hold-short line without permission can lead to a collision with an airplane landing or taking off, and it can lead the FAA to file a pilot deviation against you. If you are ever unsure, stop and ask.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as6-identify-hold-short",
        format: "identify",
        conceptIds: ["hold-short-markings"],
        prompt: "Select the marking where an airplane on the taxiway must stop before entering the runway.",
        visual: {
          name: "runway-markings",
          props: { showLabels: false },
          alt: "Top view of a runway end with unlabeled markings and a taxiway joining from the side. Each marking can be selected.",
        },
        answer: "hold-short",
        explanation:
          "The hold-short marking is the set of four yellow lines across the taxiway. An airplane coming from the taxiway stops before the two solid lines.",
        difficulty: 1,
      },
    },
    {
      type: "question",
      question: {
        id: "as6-exit-runway-scenario",
        format: "scenario",
        conceptIds: ["hold-short-markings"],
        scenario:
          "After landing on Runway 27 at a towered airport, Ana turns off onto a taxiway. She stops as soon as her nose wheel has rolled past the dashed yellow lines, with the rest of the airplane still behind them.",
        prompt: "Is Ana clear of the runway?",
        options: [
          { id: "no-whole", text: "No. She must keep going until the whole airplane has crossed all four lines" },
          {
            id: "yes-nose",
            text: "Yes, because her nose wheel is past the dashed lines",
            feedback: "The tail and wings are still near the runway. Only the whole airplane past the markings counts as clear.",
          },
          {
            id: "yes-taxiway",
            text: "Yes, because any part of the airplane on the taxiway counts",
            feedback: "Being on the taxiway is not enough. The entire airplane must cross the hold-short markings.",
          },
          {
            id: "no-clearance",
            text: "No. She must get a clearance before crossing the markings",
            feedback: "No clearance is needed to cross hold-short markings when leaving a runway. She just needs to get the whole airplane past them.",
          },
        ],
        answer: "no-whole",
        explanation:
          "When exiting, you reach the dashed side first and need no clearance to cross. You are clear of the runway only when every part of the airplane has passed both the dashed and solid lines.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "as6-p-opposite-end",
      format: "multiple-choice",
      conceptIds: ["runway-numbers"],
      prompt: "You are using Runway 14. What number is painted on the opposite end of the same runway?",
      options: [
        { id: "32", text: "32" },
        {
          id: "41",
          text: "41",
          feedback: "Reversing the digits does not give the opposite direction. Add 18: 14 + 18 = 32.",
        },
        {
          id: "14",
          text: "14",
          feedback: "Each end has its own number, because each end faces a different direction.",
        },
        {
          id: "4",
          text: "4",
          feedback: "That direction is only 100 degrees away. Opposite ends differ by 18.",
        },
      ],
      answer: "32",
      explanation:
        "Runway 14 points about 140° magnetic. The opposite direction is about 320°, so the other end is Runway 32. A quick check: the two numbers differ by 18.",
      difficulty: 2,
    },
    {
      id: "as6-p-marking-colors",
      format: "multiple-choice",
      conceptIds: ["runway-markings", "hold-short-markings"],
      prompt: "Which statement about airport marking colors is correct?",
      options: [
        { id: "white-yellow", text: "Runway markings are white; taxiway and hold-short markings are yellow" },
        {
          id: "reversed",
          text: "Runway markings are yellow; taxiway markings are white",
          feedback: "That is reversed. White is for runways, yellow for taxiways and holding positions.",
        },
        {
          id: "red",
          text: "Runway markings are red; taxiway markings are white",
          feedback: "Red is used as the background of mandatory signs, such as runway holding position signs, not for runway markings.",
        },
        {
          id: "all-yellow",
          text: "All airport markings are yellow",
          feedback: "Runway markings are white. Only taxiway, holding position and unusable-area markings are yellow.",
        },
      ],
      answer: "white-yellow",
      explanation:
        "White means runway. Yellow means taxiway, holding position or an area not meant for airplanes, even when the yellow paint is on a runway.",
      difficulty: 1,
    },
    {
      id: "as6-p-parallel-runways",
      format: "multiple-choice",
      conceptIds: ["runway-numbers"],
      prompt: "An airport has three parallel runways that all point about 360° magnetic. How are they labeled?",
      options: [
        { id: "lcr", text: "36L, 36C and 36R" },
        {
          id: "different-numbers",
          text: "35, 36 and 1",
          feedback: "Parallel runways share the same number. A letter tells them apart.",
        },
        {
          id: "abc",
          text: "36A, 36B and 36C",
          feedback: "The letters show position: L for left, C for center and R for right.",
        },
        {
          id: "zero",
          text: "0L, 0C and 0R",
          feedback: "A runway pointing 360° is numbered 36. There is no Runway 0.",
        },
      ],
      answer: "lcr",
      explanation:
        "Three parallel runways use the same number plus L, C or R, as seen from the approach direction. Two parallel runways use just L and R.",
      difficulty: 1,
    },
    {
      id: "as6-p-displaced-touchdown-tf",
      format: "true-false",
      conceptIds: ["displaced-threshold"],
      prompt:
        "When landing toward a displaced threshold, you may touch down on the pavement marked with white arrows if the runway looks long enough.",
      answer: false,
      explanation:
        "False. The pavement before a displaced threshold is for taxiing, takeoff and rollout from the opposite direction. Landing toward the threshold, you touch down at or beyond the threshold bar.",
      difficulty: 2,
    },
    {
      id: "as6-p-chevrons",
      format: "multiple-choice",
      conceptIds: ["displaced-threshold"],
      prompt: "Yellow chevrons are painted on pavement in line with a runway. What do they mean?",
      options: [
        { id: "unusable", text: "The pavement is not usable for normal landing, takeoff or taxiing" },
        {
          id: "takeoff-only",
          text: "The pavement may be used for takeoff but not for landing",
          feedback: "That describes the area before a displaced threshold, which is marked with white arrows.",
        },
        {
          id: "taxi",
          text: "It is a taxiway leading to the runway",
          feedback: "Taxiways have a solid yellow centerline, not chevrons.",
        },
        {
          id: "touchdown",
          text: "It is the best place to touch down",
          feedback: "Chevrons mark pavement you should not use. Touchdown zone markings are white bars on the runway.",
        },
      ],
      answer: "unusable",
      explanation:
        "Yellow chevrons mark pavement, such as a blast pad or stopway, that is unusable for landing, takeoff and taxiing. Yellow is the color for areas not meant for airplanes.",
      difficulty: 2,
    },
    {
      id: "as6-p-nontowered-crossing-tf",
      format: "true-false",
      conceptIds: ["hold-short-markings"],
      prompt:
        "At an airport without an operating control tower, you may cross a runway holding position marking after making sure no aircraft, vehicles or people are on the runway and no airplane is on final approach.",
      answer: true,
      explanation:
        "True. With no tower, no clearance is given, so the pilot must check that the runway and final approach are clear. Look both ways and cross promptly.",
      difficulty: 2,
    },
  ],
};

export default lesson;
