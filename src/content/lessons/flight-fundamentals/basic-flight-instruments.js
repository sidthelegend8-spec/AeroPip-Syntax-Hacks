import { PHAK } from "../../references";

const lesson = {
  id: "basic-flight-instruments",
  subjectId: "flight-fundamentals",
  order: 7,
  title: "Basic Flight Instruments",
  summary: "Read the six basic flight instruments and learn what feeds them and how they can fail.",
  objective:
    "Identify the six basic flight instruments, explain which use the pitot-static system and which use gyroscopes, read airspeed, altitude and vertical speed, and recognize the signs of a blocked pitot tube or static port.",
  estimatedMinutes: 10,
  concepts: [
    {
      id: "pitot-static-system",
      label: "The pitot-static system",
      description:
        "A pitot tube senses ram air pressure and static ports sense the surrounding air pressure to feed the airspeed indicator, altimeter and VSI.",
    },
    {
      id: "airspeed-indicator",
      label: "Airspeed indicator",
      description:
        "Shows speed through the air in knots, with colored markings for the flap, normal, caution and never-exceed speeds.",
    },
    {
      id: "altimeter",
      label: "Altimeter",
      description:
        "Shows altitude using static pressure, corrected for the day's air pressure with the setting in the Kollsman window.",
    },
    {
      id: "vertical-speed-indicator",
      label: "Vertical speed indicator",
      description: "Shows the rate of climb or descent in feet per minute, with a short lag before the rate settles.",
    },
    {
      id: "gyroscopic-instruments",
      label: "Gyroscopic instruments",
      description:
        "The attitude indicator, heading indicator and turn coordinator, which use spinning gyros to sense attitude, heading and turns.",
    },
    {
      id: "instrument-failures",
      label: "Recognizing instrument blockages",
      description: "The telltale signs of a blocked pitot tube or a blocked static port.",
    },
  ],
  references: [{ ...PHAK, section: "Chapter 8: Flight Instruments" }],
  steps: [
    {
      type: "concept",
      id: "six-pack",
      title: "Six instruments, two families",
      body: [
        "Most training airplanes have six basic flight instruments in a standard layout called the **six-pack**. The top row shows **airspeed**, **attitude** and **altitude**. The bottom row holds the **turn coordinator**, **heading indicator** and **vertical speed indicator (VSI)**.",
        "Three of them are **gyroscopic instruments**, driven by spinning gyroscopes: the attitude indicator, heading indicator and turn coordinator. The other three are **pitot-static instruments**, driven by air pressure.",
        "The **pitot tube** points forward into the airflow and senses **ram air pressure**, which grows with speed. **Static ports**, usually flush on the side of the fuselage, sense the still surrounding air. The **airspeed indicator** uses both. The **altimeter** and **VSI** use static pressure only.",
      ],
      visual: {
        name: "instrument-panel",
        props: {},
        alt: "The six basic flight instruments in two rows of three, showing straight-and-level flight at 100 knots and 3,000 feet.",
      },
      callouts: [
        {
          kind: "example",
          title: "Feel the ram air",
          text: "Ride a bike fast and you feel the air push on your face, harder the faster you go. A pitot tube feels that same push from the moving air and turns it into an airspeed reading.",
        },
        {
          kind: "simplified",
          text: "Strictly, the pitot tube feels the still air pressure plus the extra push of the moving air. The airspeed indicator subtracts the static pressure, leaving only the part caused by speed.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff7-identify-pitot-and-static",
        format: "identify",
        conceptIds: ["pitot-static-system"],
        prompt: "Select the one instrument that uses both pitot pressure and static pressure.",
        visual: {
          name: "instrument-panel",
          props: {},
          alt: "The six basic flight instruments in their standard two-row layout.",
        },
        answer: "airspeed-indicator",
        explanation:
          "The airspeed indicator compares ram air pressure from the pitot tube with static pressure. The altimeter and VSI use static pressure only, and the gyroscopic instruments use neither.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "airspeed-markings",
      title: "Reading the airspeed indicator",
      body: [
        "The **airspeed indicator** shows how fast the airplane moves through the air, usually in **knots**. Colored markings show important speed ranges. The numbers here belong to an example trainer; every airplane model has its own.",
        "The **white arc** (40 to 85 kt) is the **flap operating range**. The **green arc** (48 to 129 kt) is the **normal operating range**. The **yellow arc** (129 to 163 kt) is the **caution range**, for smooth air only. The **red line** at 163 kt is the **never-exceed speed**.",
      ],
      visual: {
        name: "airspeed-indicator",
        props: { knots: 100 },
        alt: "Airspeed indicator for the example trainer reading 100 knots, with white, green and yellow arcs and a red line.",
      },
      callouts: [
        {
          kind: "note",
          title: "Speeds with names",
          text: "The bottom of the white arc is the stall speed in landing configuration (VSO), and its top is the maximum flap extended speed (VFE). The bottom of the green arc is the stall speed with flaps up (VS1), and its top is the maximum structural cruising speed (VNO). The red line is VNE.",
        },
        {
          kind: "safety",
          text: "Fly in the yellow arc only in smooth air, and never go past the red line. Exceeding these speeds can overstress the airplane.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff7-identify-white-arc",
        format: "identify",
        conceptIds: ["airspeed-indicator"],
        prompt: "Select the marking that shows the speed range in which the flaps may be extended.",
        visual: {
          name: "airspeed-indicator",
          props: { knots: 60 },
          alt: "Airspeed indicator for the example trainer reading 60 knots, with its colored arcs and red line.",
        },
        answer: "white-arc",
        explanation:
          "The white arc, 40 to 85 kt on this trainer, is the flap operating range. Above 85 kt, the flaps should not be extended.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "reading-the-altimeter",
      title: "Reading the altimeter",
      body: [
        "The **altimeter** senses static pressure, which drops as the airplane climbs, and shows it as altitude in feet. A three-pointer altimeter has a long hand for **hundreds** of feet, a shorter hand for **thousands** and a thin pointer for **ten thousands**. Read the ten thousands first, then the thousands, then the hundreds.",
        "On this altimeter the ten-thousands pointer is just past zero, the thousands hand is halfway between 2 and 3, and the hundreds hand points at 5. The altitude is **2,500 ft**.",
        "Air pressure changes with the weather, so you set the local **altimeter setting** in the small **Kollsman window**; this one shows 30.12 inches of mercury (inHg). With the correct setting, the altimeter shows altitude above **mean sea level (MSL)**.",
      ],
      visual: {
        name: "altimeter",
        props: { feet: 2500, setting: 30.12 },
        alt: "Three-pointer altimeter reading 2,500 feet, with 30.12 in the Kollsman window.",
      },
      callouts: [
        {
          kind: "safety",
          title: "High to low, look out below",
          text: "If you fly toward an area of lower pressure and do not update the setting, the altimeter reads higher than your true altitude, so you are lower than you think.",
        },
        {
          kind: "simplified",
          text: "Altimeters also have errors in very cold or hot air. For now, assume a correctly set altimeter shows your height above sea level.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff7-read-altimeter-3450",
        format: "image-choice",
        conceptIds: ["altimeter"],
        prompt: "What altitude does this altimeter show?",
        visual: {
          name: "altimeter",
          props: { feet: 3450, setting: 29.92 },
          alt: "Three-pointer altimeter with the ten-thousands pointer just past 0, the thousands hand a little before halfway from 3 to 4, and the hundreds hand halfway from 4 to 5.",
        },
        options: [
          { id: "3450-ft", text: "3,450 ft" },
          {
            id: "4350-ft",
            text: "4,350 ft",
            feedback: "That swaps the hands. The thousands hand is between 3 and 4, and the hundreds hand is between 4 and 5.",
          },
          {
            id: "34500-ft",
            text: "34,500 ft",
            feedback: "The ten-thousands pointer is barely past zero, so the airplane is below 10,000 ft.",
          },
          {
            id: "345-ft",
            text: "345 ft",
            feedback: "The thousands hand is past 3, so the airplane is above 3,000 ft.",
          },
        ],
        answer: "3450-ft",
        explanation:
          "The ten-thousands pointer is near zero, the thousands hand is between 3 and 4, and the hundreds hand is halfway between 4 and 5. That reads 3,450 ft.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "vertical-speed",
      title: "The vertical speed indicator",
      body: [
        "The **vertical speed indicator (VSI)** shows how fast the airplane is climbing or descending, in **feet per minute (fpm)**. The numbers are in hundreds, so a needle at 5 above zero means a 500 fpm climb. Below zero means a descent.",
        "The VSI compares the static pressure now with the pressure a moment ago, which reaches it through a tiny, calibrated leak. It shows the **trend** right away, but the exact **rate** takes several seconds to settle. That short **lag** is normal.",
      ],
      visual: {
        name: "vertical-speed-indicator",
        props: { fpm: 500 },
        alt: "Vertical speed indicator with the needle pointing to 5 above the zero mark, showing a 500 foot per minute climb.",
      },
      callouts: [
        {
          kind: "note",
          text: "In steady level flight the VSI needle rests on zero. A small needle movement is an early warning that you are starting to climb or descend.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff7-read-vsi-descent",
        format: "image-choice",
        conceptIds: ["vertical-speed-indicator"],
        prompt: "What is the airplane doing, according to this VSI?",
        visual: {
          name: "vertical-speed-indicator",
          props: { fpm: -500 },
          alt: "Vertical speed indicator with the needle pointing to 5 below the zero mark.",
        },
        options: [
          { id: "descend-500", text: "Descending at 500 feet per minute" },
          {
            id: "climb-500",
            text: "Climbing at 500 feet per minute",
            feedback: "The needle is below the zero mark, which shows a descent.",
          },
          {
            id: "descend-5000",
            text: "Descending at 5,000 feet per minute",
            feedback: "The VSI scale is in hundreds of feet per minute, so the 5 means 500 fpm.",
          },
          {
            id: "level",
            text: "Flying level",
            feedback: "In level flight the needle rests on zero.",
          },
        ],
        answer: "descend-500",
        explanation:
          "The needle points to 5 on the descent side of zero. The scale is in hundreds of feet per minute, so the airplane is descending at 500 fpm.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "gyro-instruments",
      title: "The gyroscopic instruments",
      body: [
        "A spinning **gyroscope** holds its position in space, so instruments built around one can sense how the airplane moves. In many trainers, an engine-driven vacuum pump spins the attitude and heading indicators while the turn coordinator runs on electricity, so one failure cannot take out all three.",
        "The **attitude indicator** shows pitch and bank against an artificial horizon. The **turn coordinator** shows the rate of turn and, with its ball, whether the turn is coordinated.",
        "The **heading indicator** shows heading on a compass card, but it does not sense magnetism. Friction slowly makes the gyro drift, called **precession**, so you align it with the **magnetic compass** about every 15 minutes, in straight-and-level, unaccelerated flight.",
      ],
      visual: {
        name: "attitude-indicator",
        props: { pitch: 0, bank: 15 },
        alt: "Attitude indicator showing the wings banked about 15 degrees to the right with the nose level on the horizon.",
      },
      callouts: [
        {
          kind: "simplified",
          text: "Gyroscopes have more properties, such as rigidity in space and precession, that you will study in more depth later. Here we focus on what each instrument shows.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff7-heading-drift-tf",
        format: "true-false",
        conceptIds: ["gyroscopic-instruments"],
        prompt: "Because it uses a gyroscope, the heading indicator never drifts and only needs to be set once before takeoff.",
        answer: false,
        explanation:
          "False. Precession makes the heading indicator drift over time. Check it against the magnetic compass about every 15 minutes in straight-and-level, unaccelerated flight.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "blockages",
      title: "When the openings get blocked",
      body: [
        "Pitot-static instruments are only as good as the air pressure they receive. Ice, water or even an insect nest can block the openings.",
        "If the **pitot tube** and its small drain hole are both blocked, air is trapped in the line. The airspeed indicator then **acts like an altimeter**: it shows more speed as you climb and less as you descend, and it ignores real speed changes in level flight.",
        "If the **static port** is blocked, the **altimeter freezes** at the altitude where the blockage happened, the **VSI drops to zero**, and the airspeed indicator becomes unreliable.",
      ],
      callouts: [
        {
          kind: "safety",
          text: "Check that the pitot tube and static ports are uncovered and clear on every preflight inspection. In flight, use pitot heat in visible moisture if the airplane has it, and switch to the alternate static source if the static port becomes blocked.",
        },
        {
          kind: "simplified",
          text: "Real blockages can be partial and show up in more complicated ways. These two patterns are the classic ones to recognize.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff7-blocked-pitot-scenario",
        format: "scenario",
        conceptIds: ["instrument-failures", "airspeed-indicator"],
        scenario:
          "Alex climbs out through a rain shower at a steady pitch attitude and power setting. The airspeed indicator slowly shows more and more speed as the airplane climbs. After he levels off, the reading stays the same even when he reduces power.",
        prompt: "What is the most likely cause, and the best response?",
        options: [
          {
            id: "pitot-blocked",
            text: "A blocked pitot tube; fly by known pitch and power settings, cross-check the other instruments and use pitot heat if equipped",
          },
          {
            id: "real-speed",
            text: "The airplane really is speeding up; pull the nose up to slow down",
            feedback: "Pitch and power have not changed, so a real speed change is unlikely. Pulling the nose up because of a false reading could lead to a stall.",
          },
          {
            id: "static-blocked",
            text: "A blocked static port; the airspeed indicator is fine",
            feedback: "A blocked static port freezes the altimeter and zeroes the VSI. An airspeed reading that rises with altitude points to a blocked pitot tube.",
          },
          {
            id: "keep-climbing",
            text: "Keep climbing until the airspeed reading settles down",
            feedback: "Waiting for a faulty instrument to fix itself is not a plan. Recognize the failure and fly by attitude and power.",
          },
        ],
        answer: "pitot-blocked",
        explanation:
          "An airspeed indicator that rises as you climb and ignores power changes in level flight is acting like an altimeter, the classic sign of a blocked pitot tube and drain hole. Fly with known pitch and power settings, cross-check the other instruments, and use pitot heat if it is available.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "ff7-p-asi-yellow-arc",
      format: "image-choice",
      conceptIds: ["airspeed-indicator"],
      prompt: "The example trainer's airspeed indicator shows this reading. Which statement is true?",
      visual: {
        name: "airspeed-indicator",
        props: { knots: 140 },
        alt: "Airspeed indicator for the example trainer with the needle at 140 knots, inside the yellow arc.",
      },
      options: [
        { id: "caution", text: "The airplane is in the caution range: smooth air only" },
        {
          id: "normal",
          text: "The airplane is in the normal operating range",
          feedback: "The green arc ends at 129 kt. At 140 kt the needle is in the yellow arc.",
        },
        {
          id: "never-exceed",
          text: "The airplane is past its never-exceed speed",
          feedback: "The red line is at 163 kt, so 140 kt is below it, though still in the caution range.",
        },
        {
          id: "flaps",
          text: "The airplane is in the flap operating range",
          feedback: "The white arc ends at 85 kt, so the flaps should be up at 140 kt.",
        },
      ],
      answer: "caution",
      explanation:
        "On this trainer, 140 kt sits in the yellow arc between 129 and 163 kt. Fly in this range only in smooth air, because turbulence could overstress the airplane.",
      difficulty: 2,
    },
    {
      id: "ff7-p-static-only",
      format: "multiple-choice",
      conceptIds: ["pitot-static-system", "vertical-speed-indicator"],
      prompt: "Which instruments use static pressure only, without the pitot tube?",
      options: [
        { id: "alt-vsi", text: "The altimeter and the vertical speed indicator" },
        {
          id: "asi-alt",
          text: "The airspeed indicator and the altimeter",
          feedback: "The airspeed indicator also needs pitot pressure.",
        },
        {
          id: "ai-hi",
          text: "The attitude indicator and the heading indicator",
          feedback: "Those are gyroscopic instruments. They are not connected to the pitot-static system.",
        },
      ],
      answer: "alt-vsi",
      explanation:
        "The altimeter and VSI work from static pressure alone. Only the airspeed indicator needs the pitot tube as well.",
      difficulty: 1,
    },
    {
      id: "ff7-p-kollsman-change",
      format: "numeric",
      conceptIds: ["altimeter"],
      prompt:
        "Before takeoff, the Kollsman window shows 29.92. The local altimeter setting is 30.12, so you dial it in. By how many feet does the indicated altitude increase? Round to the nearest 10 ft.",
      given: [
        { label: "Old setting", value: "29.92 inHg" },
        { label: "New setting", value: "30.12 inHg" },
        { label: "Rule of thumb", value: "1 inHg ≈ 1,000 ft" },
      ],
      answer: 200,
      tolerance: 10,
      unit: "ft",
      explanation:
        "The setting rises by 0.20 inHg. Using the rule of thumb, 0.20 × 1,000 = 200 ft, so the indicated altitude goes up about 200 ft.",
      difficulty: 3,
    },
    {
      id: "ff7-p-attitude-reading",
      format: "image-choice",
      conceptIds: ["gyroscopic-instruments"],
      prompt: "What attitude does this attitude indicator show?",
      visual: {
        name: "attitude-indicator",
        props: { pitch: 5, bank: -20 },
        alt: "Attitude indicator with the miniature airplane slightly above the horizon line and the horizon tilted for a bank of about 20 degrees to the left.",
      },
      options: [
        { id: "up-left", text: "Nose up, banked left" },
        {
          id: "up-right",
          text: "Nose up, banked right",
          feedback: "Compare the miniature airplane's wings with the horizon line. The left wing is the low one, so the bank is to the left.",
        },
        {
          id: "down-left",
          text: "Nose down, banked left",
          feedback: "The miniature airplane sits above the horizon line, which means the nose is up.",
        },
        {
          id: "level",
          text: "Nose level, wings level",
          feedback: "The horizon is tilted and the nose is above it, so the airplane is neither level nor wings-level.",
        },
      ],
      answer: "up-left",
      explanation:
        "The miniature airplane sits above the horizon, so the nose is up, and its left wing is low against the tilted horizon, so the bank is to the left.",
      difficulty: 2,
    },
    {
      id: "ff7-p-heading-reading",
      format: "image-choice",
      conceptIds: ["gyroscopic-instruments"],
      prompt: "What heading does this heading indicator show?",
      visual: {
        name: "heading-indicator",
        props: { heading: 240 },
        alt: "Heading indicator card with the 24 mark, meaning 240 degrees, under the index at the top.",
      },
      options: [
        { id: "240", text: "240°" },
        {
          id: "060",
          text: "060°",
          feedback: "060° is at the bottom of the card, opposite the heading. Read the number under the index at the top.",
        },
        {
          id: "024",
          text: "024°",
          feedback: "Heading cards usually drop the last zero, so 24 on the card means 240°.",
        },
        {
          id: "210",
          text: "210°",
          feedback: "Read the number directly under the index at the top of the card.",
        },
      ],
      answer: "240",
      explanation:
        "The number under the top index is the heading. Cards drop the last zero, so 24 means 240°, roughly southwest.",
      difficulty: 1,
    },
    {
      id: "ff7-p-static-blocked-altimeter",
      format: "multiple-choice",
      conceptIds: ["instrument-failures", "altimeter"],
      prompt: "During a climb, ice completely blocks the static port. What will the altimeter show as the climb continues?",
      options: [
        { id: "frozen", text: "It stays at the altitude where the port became blocked" },
        {
          id: "correct",
          text: "It keeps showing the correct, increasing altitude",
          feedback: "With the port blocked, no new static pressure reaches the altimeter, so it cannot follow the climb.",
        },
        {
          id: "zero",
          text: "It drops to zero",
          feedback: "That is what happens to the VSI. The altimeter freezes at its last reading instead.",
        },
      ],
      answer: "frozen",
      explanation:
        "A blocked static port traps the pressure in the system, so the altimeter freezes at the altitude where the blockage happened. The VSI drops to zero at the same time.",
      difficulty: 2,
    },
  ],
};

export default lesson;
