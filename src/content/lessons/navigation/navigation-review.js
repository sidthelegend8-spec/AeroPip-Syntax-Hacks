import { ACS_PRIVATE, CFR_91_151, PHAK } from "../../references";

const lesson = {
  id: "navigation-review",
  subjectId: "navigation",
  order: 10,
  title: "Navigation Review",
  summary: "Test yourself on everything in Navigation and Flight Planning.",
  objective:
    "Recall and apply the key ideas of the navigation subject, from directions and charts to wind correction, time, fuel and planning decisions.",
  estimatedMinutes: 12,
  isReview: true,
  concepts: [],
  references: [
    { ...PHAK, section: "Chapter 16: Navigation" },
    CFR_91_151,
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task D: Cross-Country Flight Planning" },
  ],
  steps: [
    {
      type: "concept",
      id: "how-this-review-works",
      title: "How this review works",
      body: [
        "This review mixes questions from every lesson in Navigation and Flight Planning, from directions and charts to wind, time and fuel. The questions start easy and get harder as you go.",
        "Take your time, keep scratch paper handy for the calculations, and read each explanation, even when you get the answer right.",
      ],
      callouts: [
        {
          kind: "note",
          text: "All airfields, winds and numbers come from PilotPip's fictional training area. They are practice data, not real navigation information.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav10-methods-together",
        format: "multiple-choice",
        conceptIds: ["navigation-methods"],
        prompt: "On a VFR cross-country flight, how do pilotage and dead reckoning work together?",
        options: [
          {
            id: "predict-and-confirm",
            text: "Dead reckoning predicts when and where you should see each landmark, and pilotage confirms it",
          },
          {
            id: "before-and-after",
            text: "Pilotage is used only before takeoff, and dead reckoning only in the air",
            feedback: "Both are used in flight. Pilotage needs landmarks you can see out the window.",
          },
          {
            id: "pick-one",
            text: "They are never used together; you pick one method for the whole flight",
            feedback: "Pilots routinely combine them, so that each method checks the other.",
          },
        ],
        answer: "predict-and-confirm",
        explanation:
          "Your planned heading, groundspeed and time tell you where you should be, and the landmarks you see tell you where you actually are. Using both catches mistakes early.",
        difficulty: 1,
      },
    },
    {
      type: "question",
      question: {
        id: "nav10-wind-on-course",
        format: "image-choice",
        conceptIds: ["directions-in-degrees", "wind-direction-reporting", "groundspeed-wind"],
        prompt: "The dashed line shows a course of 360°, and the arrow shows the wind. What kind of wind is this for that course?",
        visual: {
          name: "compass-rose",
          props: { course: 360, windFrom: 180 },
          alt: "Compass rose with a dashed course line toward 360° and a wind arrow blowing from 180°.",
        },
        options: [
          { id: "tailwind", text: "A direct tailwind" },
          {
            id: "headwind",
            text: "A direct headwind",
            feedback: "A wind from 180° comes from the south. On a northbound course, that is from behind you, not ahead.",
          },
          {
            id: "crosswind",
            text: "A crosswind from the left",
            feedback: "A crosswind on a northbound course would come from the east or the west. This one comes from straight behind.",
          },
        ],
        answer: "tailwind",
        explanation:
          "Wind is named for where it comes from. A wind from 180° (south) blows toward the north, straight along a 360° course, so it is a direct tailwind that raises groundspeed.",
        difficulty: 1,
      },
    },
    {
      type: "question",
      question: {
        id: "nav10-match-grid-units",
        format: "match",
        conceptIds: ["parallels-latitude", "meridians-longitude", "latitude-distance", "nautical-miles-knots"],
        prompt: "Match each term with its meaning.",
        pairs: [
          { id: "parallel", term: "Parallel", definition: "An east-west line that marks latitude" },
          { id: "meridian", term: "Meridian", definition: "A pole-to-pole line that marks longitude" },
          { id: "degree-latitude", term: "One degree of latitude", definition: "About 60 NM of north-south distance" },
          { id: "knot", term: "Knot", definition: "A speed of one nautical mile per hour" },
          { id: "nautical-mile", term: "Nautical mile", definition: "About 1.15 statute miles" },
        ],
        explanation:
          "Parallels measure latitude and meridians measure longitude. Each degree of latitude is 60 minutes, and each minute is about 1 NM, which is why aviation uses nautical miles and knots.",
        difficulty: 1,
      },
    },
    {
      type: "question",
      question: {
        id: "nav10-identify-obstacle",
        format: "identify",
        conceptIds: ["terrain-obstacles", "sectional-charts"],
        prompt: "Select the symbol for a tall man-made obstacle, such as a tower.",
        visual: {
          name: "chart-excerpt",
          props: {},
          alt: "Fictional sectional-chart excerpt with numbered markers on its symbols.",
        },
        answer: "obstacle",
        explanation:
          "An obstacle symbol comes with two heights: the top in feet above mean sea level (MSL) and, in parentheses, its height above the ground (AGL). Plan to stay well clear of both terrain and obstacles.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "nav10-app-chart-currency",
        format: "true-false",
        conceptIds: ["chart-currency", "sectional-charts"],
        prompt: "A chart app on a tablet is always current, so you never need to check its effective date.",
        answer: false,
        explanation:
          "False. An electronic chart is only current if the latest edition has been downloaded. Check the effective date of every chart, paper or electronic, before you fly.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "recap-charts-and-directions",
      title: "Recap: charts and directions",
      body: [
        "So far: directions are measured clockwise from north in degrees, positions use **latitude** and **longitude**, distances are in **nautical miles** and speeds are in **knots**. A current **sectional chart** shows airports, navaids, terrain and obstacles.",
        "Next, the questions move from the chart to the cockpit: turning a course line into a heading, and then into time and fuel.",
      ],
    },
    {
      type: "question",
      question: {
        id: "nav10-vor-rose-course",
        format: "multiple-choice",
        conceptIds: ["measuring-course", "true-vs-magnetic-north"],
        prompt:
          "A student measures a course by lining the plotter up with a VOR compass rose printed on the sectional, instead of with a meridian. What kind of direction does that give?",
        options: [
          {
            id: "magnetic",
            text: "A roughly magnetic direction, because VOR compass roses are aligned with magnetic north",
          },
          {
            id: "true",
            text: "A true course, the same as measuring at a meridian",
            feedback:
              "Meridians run to true north, but VOR compass roses are turned to line up with magnetic north. The two differ by the variation.",
          },
          {
            id: "compass",
            text: "A compass heading, ready to steer",
            feedback:
              "A compass heading also needs the wind correction and the airplane's deviation. The VOR rose gives only a magnetic direction.",
          },
        ],
        answer: "magnetic",
        explanation:
          "True course is measured against a meridian, which points to true north. VOR compass roses are oriented to magnetic north, so mixing the two methods can put variation into your plan twice, or leave it out.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "nav10-late-checkpoint",
        format: "multiple-choice",
        conceptIds: ["navigation-log", "groundspeed-from-checkpoints"],
        prompt:
          "Your nav log says you should pass a checkpoint at 14:32, but you pass it at 14:35. What does this most likely tell you?",
        options: [
          { id: "slower", text: "Your groundspeed is lower than planned, so later times and fuel need updating" },
          {
            id: "off-course",
            text: "You must have drifted off course",
            feedback:
              "Being late tells you about your speed along the route. Whether you are off course is shown by where the checkpoint is, not when you reach it.",
          },
          {
            id: "ignore",
            text: "Nothing useful, because nav log times are only rough guesses",
            feedback:
              "Planned times are estimates, but a steady difference is valuable information. It is how you catch a wind change early.",
          },
        ],
        answer: "slower",
        explanation:
          "Arriving late means you are covering the ground more slowly than planned, usually because of a stronger headwind. Work out the new groundspeed and update your times and fuel.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "nav10-order-fuel-check",
        format: "order",
        conceptIds: ["time-en-route", "fuel-required", "vfr-fuel-reserves", "usable-fuel"],
        prompt: "Put these steps for checking a flight's fuel in order, from first to last.",
        items: [
          { id: "time", text: "Find the time en route from the distance and groundspeed" },
          { id: "trip-fuel", text: "Multiply the time in hours by the fuel burn rate" },
          { id: "reserve", text: "Add the required day or night VFR reserve" },
          { id: "compare", text: "Compare the total with the usable fuel on board" },
        ],
        explanation:
          "Fuel depends on time, so time comes first. Trip fuel plus the reserve gives the minimum, and that must fit within the usable fuel, not the total tank capacity.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "recap-time-and-fuel",
      title: "Recap: time and fuel",
      body: [
        "Time en route = distance ÷ **groundspeed**, which gives hours; multiply by 60 for minutes. In flight, you can measure groundspeed between two checkpoints.",
        "Fuel required = time × burn rate. For VFR in an airplane, add a reserve of at least **30 minutes by day** or **45 minutes at night** at normal cruise, and count only **usable** fuel.",
      ],
    },
    {
      type: "question",
      question: {
        id: "nav10-remaining-time",
        format: "numeric",
        conceptIds: ["groundspeed-from-checkpoints", "time-en-route", "dst-relationship"],
        prompt:
          "You fly between two checkpoints 14 NM apart in 8 min. At that groundspeed, how many minutes will the remaining 42 NM to your destination take? Round to the nearest minute.",
        given: [
          { label: "Distance between checkpoints", value: "14 NM" },
          { label: "Time between checkpoints", value: "8 min" },
          { label: "Remaining distance", value: "42 NM" },
        ],
        answer: 24,
        tolerance: 1,
        unit: "min",
        explanation:
          "14 NM in 8 min is 1.75 NM per minute, a groundspeed of 105 kt. The remaining 42 NM takes 42 ÷ 1.75 = 24 min.",
        difficulty: 3,
      },
    },
    {
      type: "question",
      question: {
        id: "nav10-night-fuel",
        format: "numeric",
        conceptIds: ["fuel-required", "vfr-fuel-reserves"],
        prompt:
          "A night VFR flight in the fictional training area from Cedar Valley (CDV) to Fairhaven (FHV) has an estimated time en route of 88 min with the example wind of 270° at 15 kt. What is the minimum usable fuel needed at takeoff, including the night reserve? Round to the nearest tenth of a gallon.",
        given: [
          { label: "Time en route", value: "88 min" },
          { label: "Fuel burn", value: "8 gph" },
          { label: "Reserve", value: "45 min at normal cruise (night VFR)" },
          { label: "Taxi and climb allowance", value: "Not included (simplified)" },
        ],
        answer: 17.7,
        tolerance: 0.3,
        unit: "gal",
        explanation:
          "Trip fuel: 88 ÷ 60 × 8 = 11.7 gal. Night reserve: 45 min at 8 gph = 6 gal. Total: 11.7 + 6 = 17.7 gal of usable fuel.",
        difficulty: 3,
      },
    },
    {
      type: "question",
      question: {
        id: "nav10-compass-heading-chain",
        format: "numeric",
        conceptIds: ["heading-sequence", "variation-correction", "compass-deviation", "course", "heading"],
        prompt:
          "Work from the chart to the compass for the leg from Dunmore Regional (DNM) to Eagle Lake (EGL) in the fictional training area. What compass heading should you steer? Enter the number of degrees only.",
        given: [
          { label: "True course", value: "108°" },
          { label: "Wind correction angle", value: "10° left (wind 360° at 20 kt)" },
          { label: "Variation", value: "8°E" },
          { label: "Deviation card", value: "For 090, Steer 092" },
        ],
        answer: 92,
        tolerance: 0,
        unit: "°",
        explanation:
          "True heading: 108° - 10° = 098°. Magnetic heading: 098° - 8° (east is least) = 090°. The card says for 090 steer 092, so the compass heading is 092°.",
        difficulty: 3,
      },
    },
    {
      type: "question",
      question: {
        id: "nav10-drift-correction",
        format: "scenario",
        conceptIds: ["track-and-drift", "crosswind-drift", "wind-correction-angle"],
        scenario:
          "Dana is flying the fictional training-area route from Fairhaven (FHV) to Birch Point (BCH), a true course of 094°. She is holding a true heading of 094°, and comparing her position with the chart shows her track over the ground is about 105° true. The forecast wind was 360° at 20 kt.",
        prompt: "What should Dana do?",
        options: [
          {
            id: "left-into-wind",
            text: "Turn left to regain the course line, then hold a true heading of about 083°, into the wind",
          },
          {
            id: "right-to-track",
            text: "Turn right to a heading of about 105° to match the track",
            feedback:
              "Turning right moves the nose away from the north wind, so the track would drift even farther south of course.",
          },
          {
            id: "hold-094",
            text: "Keep holding 094°, because the wind will push her back onto course later",
            feedback: "A steady wind keeps pushing the same way. The track will keep drifting south until she corrects.",
          },
          {
            id: "into-wind-fully",
            text: "Turn to 360°, straight into the wind",
            feedback:
              "Pointing straight into the wind would stop her progress toward Birch Point. The correction she needs is about 11°, not 94°.",
          },
        ],
        answer: "left-into-wind",
        explanation:
          "A north wind drifts an eastbound airplane south, so her track (105°) is right of her course (094°). Correcting about 11° left, into the wind, gives a heading of about 083° that keeps the track on 094°.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [],
};

export default lesson;
