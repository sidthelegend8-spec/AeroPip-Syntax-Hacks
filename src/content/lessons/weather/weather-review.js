import { ACS_PRIVATE, AIM, AWH, PHAK } from "../../references";

const lesson = {
  id: "weather-review",
  subjectId: "weather",
  order: 10,
  title: "Aviation Weather Review",
  summary: "Test yourself on everything in Aviation Weather.",
  objective:
    "Recall and apply the key ideas of the course, from pressure, clouds and fronts to weather hazards, METARs, TAFs, advisories and the go or no-go decision.",
  estimatedMinutes: 12,
  isReview: true,
  concepts: [],
  references: [
    { ...AWH, section: "Weather theory, weather hazards, and weather products (METAR, TAF, AIRMET, SIGMET, PIREP)" },
    { ...PHAK, section: "Chapter 12: Weather Theory; Chapter 13: Aviation Weather Services" },
    { ...AIM, section: "Chapter 7, Section 1: Meteorology" },
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task C: Weather Information" },
  ],
  steps: [
    {
      type: "concept",
      id: "how-this-review-works",
      title: "How this review works",
      body: [
        "This review mixes questions from every lesson in Aviation Weather. It starts with how the weather works, then moves to the hazards, the reports and forecasts pilots read, and finally the decision to go or stay on the ground.",
        "The questions start easy and get harder as you go. Read each explanation, even when you get the answer right.",
      ],
      callouts: [
        {
          kind: "note",
          text: "Every report, forecast and station in this review is example data from PilotPip's fictional training area, not live weather. For a real flight, get an official briefing.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx10-standard-sea-level",
        format: "multiple-choice",
        conceptIds: ["standard-atmosphere"],
        prompt: "What are the temperature and pressure of the standard atmosphere at sea level?",
        options: [
          { id: "fifteen-2992", text: "15 °C and 29.92 inHg" },
          {
            id: "zero-3000",
            text: "0 °C and 30.00 inHg",
            feedback: "0 °C is the freezing point of water, not the standard temperature, and standard pressure is 29.92 inHg.",
          },
          {
            id: "twenty-2892",
            text: "20 °C and 28.92 inHg",
            feedback: "Both numbers are off. The standard atmosphere uses 15 °C and 29.92 inHg at sea level.",
          },
        ],
        answer: "fifteen-2992",
        explanation:
          "The standard atmosphere is an agreed average: 15 °C and 29.92 inHg (1013.2 hPa) at sea level. Altimeters and performance charts are built around it.",
        difficulty: 1,
      },
    },
    {
      type: "question",
      question: {
        id: "wx10-wind-around-low",
        format: "multiple-choice",
        conceptIds: ["wind-circulation", "pressure-systems"],
        prompt: "In the Northern Hemisphere, how does the wind blow around an area of low pressure?",
        options: [
          { id: "ccw-in", text: "Counterclockwise and inward" },
          {
            id: "cw-out",
            text: "Clockwise and outward",
            feedback: "That is how the wind blows around a high.",
          },
          {
            id: "straight-in",
            text: "Straight in toward the center from every side",
            feedback: "The Earth's rotation turns the wind, so it spirals in rather than blowing straight to the center.",
          },
        ],
        answer: "ccw-in",
        explanation:
          "Air flows from high to low pressure, and the Earth's rotation bends it. In the Northern Hemisphere that makes it spiral counterclockwise and inward around a low, and clockwise and outward around a high.",
        difficulty: 1,
      },
    },
    {
      type: "question",
      question: {
        id: "wx10-storm-cloud",
        format: "identify",
        conceptIds: ["cloud-families", "thunderstorms"],
        prompt: "Which of these clouds can grow into a thunderstorm, with lightning, hail and violent turbulence? Tap it.",
        visual: {
          name: "cloud-types",
          props: { showLabels: false },
          alt: "Cloud types drawn at their usual heights, from low layered clouds to high wispy clouds and a towering storm cloud.",
        },
        answer: "cumulonimbus",
        explanation:
          "The cumulonimbus is the thunderstorm cloud: a tower of vertical development that can reach high into the sky and spread into an anvil top. Everything a thunderstorm brings comes from it.",
        difficulty: 1,
      },
    },
    {
      type: "question",
      question: {
        id: "wx10-high-to-low",
        format: "scenario",
        conceptIds: ["altimeter-setting", "atmospheric-pressure"],
        scenario:
          "You fly from an area of high pressure into an area of low pressure, holding the same altimeter reading the whole way, and you forget to update your altimeter setting.",
        prompt: "Compared with what your altimeter shows, where is your airplane?",
        options: [
          { id: "lower", text: "Lower than the altimeter shows" },
          {
            id: "higher",
            text: "Higher than the altimeter shows",
            feedback: "That's the error when flying from low pressure to high pressure.",
          },
          {
            id: "same",
            text: "Exactly where it shows, since the altimeter measures height directly",
            feedback: "An altimeter measures air pressure, not height, so a change in pressure fools it.",
          },
        ],
        answer: "lower",
        explanation:
          "Flying from high to low pressure with an old setting, the altimeter reads too high, so you are lower than you think. Pilots remember it as \"high to low, look out below.\" Update the setting from nearby stations as you go.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "wx10-evening-fog",
        format: "true-false",
        conceptIds: ["dew-point-spread", "fog"],
        prompt:
          "On a calm, clear evening the temperature is 9 °C and the dew point is 8 °C. Fog is more likely to form overnight than on an evening with a 10 °C spread.",
        answer: true,
        explanation:
          "A spread of just 1 °C means the air is nearly saturated. As the ground cools under clear skies and calm wind, the temperature can drop to the dew point, and radiation fog forms.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "wx10-cold-front-weather",
        format: "multiple-choice",
        conceptIds: ["cold-fronts"],
        prompt: "What weather usually comes with a fast-moving cold front?",
        options: [
          { id: "showers-then-clear", text: "A narrow band of showers or thunderstorms, a wind shift, then cooler, clearer air" },
          {
            id: "wide-drizzle",
            text: "Days of light drizzle over a wide area ahead of the front",
            feedback: "Wide areas of steady rain and drizzle ahead of the front are typical of a warm front.",
          },
          {
            id: "no-change",
            text: "No change at all, because fronts only affect high altitudes",
            feedback: "Fronts bring clear changes at the surface: wind, temperature, pressure, clouds and visibility.",
          },
        ],
        answer: "showers-then-clear",
        explanation:
          "A cold front's steep edge shoves warm air up fast, building tall cumulus clouds and showers or thunderstorms along a narrow band. After it passes, the wind shifts, the temperature drops and the visibility usually improves.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "wx10-icing-ingredients",
        format: "multiple-choice",
        conceptIds: ["structural-icing"],
        prompt: "Structural ice forms on an airplane when two things come together. What are they?",
        options: [
          { id: "moisture-freezing", text: "Visible moisture and an airplane surface at or below 0 °C" },
          {
            id: "wind-altitude",
            text: "Strong wind and an altitude above 10,000 ft",
            feedback: "Neither wind nor a particular altitude makes ice. You need liquid water and a cold surface.",
          },
          {
            id: "night-clear",
            text: "Night flight and clear skies",
            feedback: "Clear air has no visible moisture to freeze onto the airplane.",
          },
        ],
        answer: "moisture-freezing",
        explanation:
          "Structural icing needs visible moisture, such as cloud, rain or drizzle, and an airplane surface at or below freezing. Avoid flying into visible moisture when the temperature there is near or below 0 °C.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "wx10-metar-category",
        format: "scenario",
        conceptIds: ["flight-categories", "metar-weather-sky"],
        scenario: "Example data, not live weather. Fictional Fairhaven reports: METAR KFHV 181553Z 15008KT 4SM BR BKN015 OVC040 12/10 A3001",
        prompt: "What is the flight category?",
        options: [
          { id: "mvfr", text: "MVFR" },
          {
            id: "vfr",
            text: "VFR",
            feedback: "VFR needs a ceiling above 3,000 ft and visibility above 5 SM. Both are lower here.",
          },
          {
            id: "ifr",
            text: "IFR",
            feedback: "IFR starts below a 1,000 ft ceiling or 3 SM visibility. This report is better than that.",
          },
        ],
        answer: "mvfr",
        explanation:
          "The ceiling is the lowest broken or overcast layer: BKN015, or 1,500 ft. The visibility is 4 SM. A ceiling from 1,000 to 3,000 ft and visibility from 3 to 5 SM are both marginal VFR, so the category is MVFR.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "wx10-metar-groups",
        format: "match",
        conceptIds: ["metar-wind-visibility", "metar-temp-altimeter", "metar-weather-sky"],
        prompt: "Match each METAR group to its meaning.",
        pairs: [
          { id: "wind", term: "27015G25KT", definition: "Wind from 270° at 15 knots, gusting to 25" },
          { id: "temp", term: "M02/M05", definition: "Temperature minus 2 °C, dew point minus 5 °C" },
          { id: "alt", term: "A2992", definition: "Altimeter setting 29.92 inHg" },
          { id: "sky", term: "OVC008", definition: "Overcast clouds at 800 ft above the ground" },
        ],
        explanation:
          "Wind gives the direction it blows from, the speed and any gust. M means minus. A is the altimeter setting in inches of mercury. Cloud heights are in hundreds of feet above the ground, so OVC008 is an overcast layer at 800 ft.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "wx10-pirep-urgent",
        format: "multiple-choice",
        conceptIds: ["pireps"],
        prompt: "A pilot report starts with UUA instead of UA. What does that tell you?",
        options: [
          { id: "urgent", text: "It is an urgent report of a hazard, such as severe turbulence or severe icing" },
          {
            id: "unverified",
            text: "It is unverified and should be ignored",
            feedback: "UUA means urgent. Those are the reports you most need to read.",
          },
          {
            id: "upper-air",
            text: "It comes from a weather balloon, not a pilot",
            feedback: "PIREPs come from pilots in flight. UUA marks an urgent one.",
          },
        ],
        answer: "urgent",
        explanation:
          "UA marks a routine PIREP and UUA an urgent one, for hazards such as a funnel cloud, severe turbulence, severe icing, hail, low-level wind shear or volcanic ash.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "wx10-taf-tempo",
        format: "scenario",
        conceptIds: ["taf-change-groups", "taf-time-windows"],
        scenario:
          "Example data, not live weather. Part of a TAF for fictional Alder Field: FM181500 22010KT P6SM SCT040 TEMPO 1816/1819 3SM -SHRA BKN025",
        prompt: "What does the forecast say for 1600Z to 1900Z on the 18th?",
        options: [
          {
            id: "mostly-good",
            text: "Mostly more than 6 SM and scattered clouds, with brief spells of 3 SM in light rain showers under a 2,500 ft ceiling",
          },
          {
            id: "all-bad",
            text: "3 SM in light rain showers for the whole three hours",
            feedback: "TEMPO means temporary spells, not conditions that last the whole window.",
          },
          {
            id: "improving",
            text: "Weather that slowly gets better and stays better after 1900Z",
            feedback: "That would be a BECMG group. TEMPO describes short spells that come and go.",
          },
        ],
        answer: "mostly-good",
        explanation:
          "FM starts the main forecast: wind 220° at 10 knots, more than 6 SM, scattered clouds at 4,000 ft. TEMPO adds short spells of worse weather within the window. When planning, assume you might meet the worst conditions in the window you will be there.",
        difficulty: 3,
      },
    },
    {
      type: "question",
      question: {
        id: "wx10-personal-minimums",
        format: "scenario",
        conceptIds: ["personal-minimums", "taf-planning"],
        scenario:
          "Example data, not live weather. Your personal minimums for a cross-country flight are a ceiling above 3,000 ft and visibility above 5 SM. The TAF for your arrival time at fictional Granite City forecasts 4SM BR BKN025.",
        prompt: "What should you do?",
        options: [
          {
            id: "delay",
            text: "Delay, change the plan or cancel, because the forecast is below your personal minimums",
          },
          {
            id: "go-legal",
            text: "Go as planned, because 4 SM and a 2,500 ft ceiling are legal for VFR",
            feedback: "Legal isn't the same as a good idea for you. Personal minimums exist so you don't argue yourself out of them on the day.",
          },
          {
            id: "go-and-see",
            text: "Take off and decide when you get there",
            feedback: "Deciding on the ground, with time and options, is safer than deciding in deteriorating weather.",
          },
        ],
        answer: "delay",
        explanation:
          "The forecast may be legal for VFR, but it is below the minimums you set for yourself. Wait for better weather, pick a different destination, or cancel. Set personal minimums ahead of time and stick to them.",
        difficulty: 3,
      },
    },
  ],
};

export default lesson;
