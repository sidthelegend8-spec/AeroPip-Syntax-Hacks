import { ACS_PRIVATE, PHAK } from "../../references";

const lesson = {
  id: "intro-to-navigation",
  subjectId: "navigation",
  order: 1,
  title: "Introduction to Aviation Navigation",
  summary: "Discover how pilots find their way, and learn the units and directions every navigator uses.",
  objective:
    "Describe the four main ways pilots navigate, convert between nautical and statute miles, read directions in degrees, and tell true north from magnetic north.",
  estimatedMinutes: 7,
  concepts: [
    {
      id: "navigation-methods",
      label: "Ways pilots navigate",
      description: "Pilotage, dead reckoning, radio navigation and GPS, and why student pilots learn the first two.",
    },
    {
      id: "nautical-miles-knots",
      label: "Nautical miles and knots",
      description: "Pilots measure distance in nautical miles (about 1.15 statute miles) and speed in knots (nautical miles per hour).",
    },
    {
      id: "directions-in-degrees",
      label: "Directions in degrees",
      description: "Directions are measured clockwise from north, from 000° to 360°, and always written with three digits.",
    },
    {
      id: "true-vs-magnetic-north",
      label: "True north and magnetic north",
      description: "True north points to the geographic North Pole, while a magnetic compass points toward magnetic north.",
    },
  ],
  references: [
    { ...PHAK, section: "Chapter 16: Navigation" },
    { ...ACS_PRIVATE, section: "Area of Operation VI: Navigation, Task A: Pilotage and Dead Reckoning" },
  ],
  steps: [
    {
      type: "concept",
      id: "four-ways-to-navigate",
      title: "Four ways to find your way",
      body: [
        "Navigation means knowing where you are, where you are going and how to get there. Pilots use four main methods, and they often use several at once.",
        "**Pilotage** means flying by visible landmarks such as rivers, roads, towns and lakes, and comparing them with a chart. **Dead reckoning** means working out a heading, groundspeed and time, then flying those numbers. **Radio navigation** uses signals from ground stations such as a **VOR**. **GPS** uses signals from satellites to show your position.",
      ],
      visual: {
        name: "route-map",
        props: {},
        alt: "Map of the fictional Contrail training area, with true north at the top and six example airfields.",
      },
    },
    {
      type: "question",
      question: {
        id: "nav1-pilotage-landmarks",
        format: "multiple-choice",
        conceptIds: ["navigation-methods"],
        prompt: "A pilot follows a river and checks each bridge and town against the chart. Which navigation method is this?",
        options: [
          { id: "pilotage", text: "Pilotage" },
          {
            id: "dead-reckoning",
            text: "Dead reckoning",
            feedback: "Dead reckoning relies on a computed heading, groundspeed and time, not on spotting landmarks.",
          },
          {
            id: "radio",
            text: "Radio navigation",
            feedback: "Radio navigation uses signals from ground stations. This pilot is looking out the window.",
          },
          {
            id: "gps",
            text: "GPS",
            feedback: "GPS uses satellite signals. This pilot is matching what they see with the chart.",
          },
        ],
        answer: "pilotage",
        explanation:
          "Pilotage is navigation by reference to landmarks you can see. Matching a river, its bridges and nearby towns with the chart is pilotage at its simplest.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "why-learn-the-basics",
      title: "Why start with the basics?",
      body: [
        "Most airplanes today carry GPS, so why learn to navigate with a chart and a clock? Because electronics can fail, batteries can run flat and signals can be lost. A pilot who can navigate without them always has a way to carry on.",
        "That is why student pilots learn **pilotage** and **dead reckoning** first. Radio navigation and GPS make flying easier, and you will learn to use them too, but the basics give you a backup that does not depend on electronics.",
      ],
      visual: {
        name: "route-map",
        props: { from: "ALD", to: "BCH" },
        alt: "Fictional training area map with a route drawn from Alder Field northeast to Birch Point.",
      },
      callouts: [
        {
          kind: "example",
          title: "Both methods at once",
          text: "Imagine flying from Alder Field to Birch Point in this course's fictional training area. Before takeoff you work out a heading and how many minutes the trip should take (dead reckoning). In flight you check landmarks against the chart to confirm you are where the numbers say (pilotage).",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav1-gps-only-tf",
        format: "true-false",
        conceptIds: ["navigation-methods"],
        prompt: "Because most training airplanes have GPS, student pilots do not need to learn pilotage or dead reckoning.",
        answer: false,
        explanation:
          "False. GPS is a great tool, but it can fail or lose its signal. Pilotage and dead reckoning let you keep navigating with just a chart, a clock and the compass.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "nautical-miles-and-knots",
      title: "Nautical miles and knots",
      body: [
        "Pilots measure distance in **nautical miles** (NM), not the statute miles used on road signs. One nautical mile is about 6,076 ft, while a statute mile is 5,280 ft. So 1 NM is about **1.15 statute miles**.",
        "Speed is measured in **knots** (kt). One knot is one nautical mile per hour, so an airplane cruising at 105 kt covers 105 NM in an hour. A knot already means 'per hour', so pilots never say 'knots per hour'.",
        "Nautical miles fit the globe neatly: **1 NM is about one minute of latitude**. You will use that link in the next lesson.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Converting a trip",
          text: "A 60 NM flight is about 60 × 1.15 = 69 statute miles. To go the other way, divide by 1.15: a 46 statute mile trip is about 46 ÷ 1.15 = 40 NM.",
        },
        {
          kind: "simplified",
          text: "Exactly, 1 NM is 1,852 meters, about 6,076.1 ft or 1.1508 statute miles. Rounding to 1.15 is accurate enough for planning.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav1-nm-to-statute",
        format: "numeric",
        conceptIds: ["nautical-miles-knots"],
        prompt: "A flight is 100 NM long. About how many statute miles is that? Round to the nearest whole statute mile.",
        given: [
          { label: "Distance", value: "100 NM" },
          { label: "Conversion", value: "1 NM ≈ 1.15 statute miles" },
        ],
        answer: 115,
        tolerance: 1,
        unit: "statute miles",
        explanation:
          "Multiply nautical miles by 1.15: 100 × 1.15 = 115 statute miles. The number gets bigger because each statute mile is shorter than a nautical mile.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "directions-in-degrees",
      title: "Directions in degrees",
      body: [
        "Pilots describe a direction as an angle measured **clockwise from north**, from 000° all the way around to 360°. East is **090°**, south is **180°** and west is **270°**. Halfway points follow the same pattern: northeast is 045°, southeast 135°, southwest 225° and northwest 315°.",
        "Directions are always written and spoken with **three digits**, so east is 090°, never 90°. North can be written 000° or 360°; pilots usually say 360 for a heading of north.",
      ],
      visual: {
        name: "compass-rose",
        props: {},
        alt: "Compass rose with north at the top and the cardinal and intercardinal directions labeled around the circle.",
      },
      callouts: [
        {
          kind: "note",
          title: "Why three digits?",
          text: "Saying every digit, such as 'zero nine zero' for east, makes a direction hard to mishear over a noisy radio.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav1-rose-southwest",
        format: "image-choice",
        conceptIds: ["directions-in-degrees"],
        prompt: "The pointer shows which way the airplane's nose is pointing. Which direction is it?",
        visual: {
          name: "compass-rose",
          props: { heading: 225 },
          alt: "Compass rose with the aircraft nose pointer aimed halfway between south and west.",
        },
        options: [
          { id: "sw", text: "225°, southwest" },
          {
            id: "se",
            text: "135°, southeast",
            feedback: "Southeast (135°) is halfway between east and south. The pointer is halfway between south and west.",
          },
          {
            id: "nw",
            text: "315°, northwest",
            feedback: "Northwest (315°) is halfway between west and north. The pointer is below west, not above it.",
          },
          {
            id: "ne",
            text: "045°, northeast",
            feedback: "Northeast (045°) is halfway between north and east, on the opposite side of the rose.",
          },
        ],
        answer: "sw",
        explanation:
          "Count clockwise from north: east is 090°, south 180° and west 270°. Halfway between south and west is 225°, southwest.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "two-norths",
      title: "Two different norths",
      body: [
        "Navigation uses two norths. **True north** is the direction to the geographic North Pole, the top of the axis Earth spins on, where all lines of longitude meet. Aeronautical charts are drawn using true north.",
        "**Magnetic north** is the direction a compass points. A compass lines up with Earth's magnetic field, which leads toward a magnetic pole in the Arctic. That pole sits hundreds of miles from the geographic pole, and it slowly moves.",
        "Because the two norths are in different places, a direction measured on a chart and a direction read from a compass can differ. Lesson 5 shows how pilots handle that difference.",
      ],
      callouts: [
        {
          kind: "simplified",
          text: "Earth's magnetic field is uneven, so a compass only roughly points at the magnetic pole. For now, 'a compass points to magnetic north' is all you need.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav1-match-terms",
        format: "match",
        conceptIds: ["navigation-methods", "true-vs-magnetic-north"],
        prompt: "Match each term with its description.",
        pairs: [
          { id: "pilotage", term: "Pilotage", definition: "Navigating by comparing landmarks you can see with the chart" },
          { id: "dead-reckoning", term: "Dead reckoning", definition: "Navigating by a computed heading, groundspeed and time" },
          { id: "true-north", term: "True north", definition: "The direction to the geographic North Pole" },
          { id: "magnetic-north", term: "Magnetic north", definition: "The direction a magnetic compass points" },
        ],
        explanation:
          "Pilotage and dead reckoning are the two methods every student pilot learns first. True north is what charts use, and magnetic north is what the compass shows.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "nav1-gps-fails-scenario",
        format: "scenario",
        conceptIds: ["navigation-methods"],
        scenario:
          "Jordan is a student pilot on a solo cross-country flight in good weather. Halfway along the route, the airplane's GPS display goes blank. Jordan has a current chart, a clock and the headings and checkpoint times planned before the flight.",
        prompt: "What is the best way for Jordan to keep navigating?",
        options: [
          {
            id: "pilotage-dr",
            text: "Hold the planned heading, track progress with the clock, and confirm each checkpoint by matching landmarks with the chart",
          },
          {
            id: "circle",
            text: "Circle in place until the GPS starts working again",
            feedback: "Circling burns fuel and time, and the GPS may never come back. Jordan already has what is needed to keep going.",
          },
          {
            id: "big-town",
            text: "Fly toward the largest town in sight and hope it is the destination",
            feedback: "Guessing is how pilots get lost. Jordan should compare landmarks with the chart to know which town is which.",
          },
          {
            id: "descend",
            text: "Descend very low to read road signs",
            feedback: "Flying low to read signs is unsafe and puts the airplane close to terrain and obstacles.",
          },
        ],
        answer: "pilotage-dr",
        explanation:
          "This is exactly why students learn dead reckoning and pilotage. If Jordan ever feels unsure of position, asking air traffic control for help is also a smart, safe choice.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "nav1-p-knot-meaning",
      format: "multiple-choice",
      conceptIds: ["nautical-miles-knots"],
      prompt: "What does a speed of one knot mean?",
      options: [
        { id: "nm-per-hour", text: "One nautical mile per hour" },
        {
          id: "sm-per-hour",
          text: "One statute mile per hour",
          feedback: "That is one mile per hour, the unit on a car's speedometer. A knot uses the longer nautical mile.",
        },
        {
          id: "nm-per-minute",
          text: "One nautical mile per minute",
          feedback: "One nautical mile per minute would be 60 knots.",
        },
        {
          id: "km-per-hour",
          text: "One kilometer per hour",
          feedback: "Kilometers per hour is a metric unit. A knot is based on the nautical mile.",
        },
      ],
      answer: "nm-per-hour",
      explanation: "A knot is one nautical mile per hour. That is why pilots never need to say 'knots per hour'.",
      difficulty: 1,
    },
    {
      id: "nav1-p-three-digits-tf",
      format: "true-false",
      conceptIds: ["directions-in-degrees"],
      prompt: "Pilots normally write the direction east as 90°.",
      answer: false,
      explanation:
        "False. Directions always use three digits, so east is written 090°. Three digits keep directions clear and hard to mishear.",
      difficulty: 1,
    },
    {
      id: "nav1-p-rose-northwest",
      format: "image-choice",
      conceptIds: ["directions-in-degrees"],
      prompt: "The pointer shows the airplane's heading. Which reading matches it?",
      visual: {
        name: "compass-rose",
        props: { heading: 315 },
        alt: "Compass rose with the aircraft nose pointer aimed halfway between west and north.",
      },
      options: [
        { id: "nw", text: "315°, northwest" },
        {
          id: "ne",
          text: "045°, northeast",
          feedback: "Northeast (045°) is between north and east. The pointer is on the west side of north.",
        },
        {
          id: "sw",
          text: "225°, southwest",
          feedback: "Southwest (225°) is between south and west. The pointer is above west, toward north.",
        },
        {
          id: "w",
          text: "270°, west",
          feedback: "West is 270°. The pointer is 45° farther clockwise, halfway between west and north.",
        },
      ],
      answer: "nw",
      explanation: "Halfway between west (270°) and north (360°) is 315°, northwest.",
      difficulty: 1,
    },
    {
      id: "nav1-p-statute-to-nm",
      format: "numeric",
      conceptIds: ["nautical-miles-knots"],
      prompt:
        "A friend says the drive between two towns is 230 statute miles. About how far is that in nautical miles? Round to the nearest whole NM.",
      given: [
        { label: "Distance", value: "230 statute miles" },
        { label: "Conversion", value: "1 NM ≈ 1.15 statute miles" },
      ],
      answer: 200,
      tolerance: 2,
      unit: "NM",
      explanation:
        "Divide statute miles by 1.15 to get nautical miles: 230 ÷ 1.15 = 200 NM. The number gets smaller because each nautical mile is longer.",
      difficulty: 2,
    },
    {
      id: "nav1-p-compass-north",
      format: "multiple-choice",
      conceptIds: ["true-vs-magnetic-north"],
      prompt: "The magnetic compass in an airplane points toward which north?",
      options: [
        { id: "magnetic", text: "Magnetic north" },
        {
          id: "true",
          text: "True north",
          feedback: "True north is the geographic pole. A compass responds to Earth's magnetic field instead.",
        },
        {
          id: "chart-top",
          text: "Whichever way the top of the chart faces",
          feedback: "Charts are drawn using true north, but a compass responds only to magnetism, not to the chart.",
        },
      ],
      answer: "magnetic",
      explanation:
        "A compass lines up with Earth's magnetic field, so it points toward magnetic north. Charts use true north, which is why the two can disagree.",
      difficulty: 2,
    },
    {
      id: "nav1-p-dead-reckoning",
      format: "multiple-choice",
      conceptIds: ["navigation-methods"],
      prompt: "Which navigation method relies mainly on a computed heading, groundspeed and elapsed time?",
      options: [
        { id: "dead-reckoning", text: "Dead reckoning" },
        {
          id: "pilotage",
          text: "Pilotage",
          feedback: "Pilotage relies on spotting landmarks and comparing them with the chart.",
        },
        {
          id: "gps",
          text: "GPS",
          feedback: "GPS works out your position from satellite signals, so you do not compute it yourself.",
        },
        {
          id: "radio",
          text: "Radio navigation",
          feedback: "Radio navigation follows signals from ground stations such as a VOR.",
        },
      ],
      answer: "dead-reckoning",
      explanation:
        "Dead reckoning works out where you will be from your heading, groundspeed and the time flown. It pairs naturally with pilotage, which confirms your position by sight.",
      difficulty: 2,
    },
  ],
};

export default lesson;
