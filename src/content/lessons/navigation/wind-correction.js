import { PHAK } from "../../references";

const lesson = {
  id: "wind-correction",
  subjectId: "navigation",
  order: 6,
  title: "Wind Correction Fundamentals",
  summary: "See how wind pushes an airplane off course, and how pilots correct for it.",
  objective:
    "Read a wind report, predict which way a crosswind will make the airplane drift, explain how a wind correction angle keeps it on course, and find groundspeed with a direct headwind or tailwind.",
  estimatedMinutes: 8,
  concepts: [
    {
      id: "wind-direction-reporting",
      label: "How wind is reported",
      description:
        "Wind is named for the direction it blows from, measured from true north in forecasts and from magnetic north when given for takeoff and landing.",
    },
    {
      id: "crosswind-drift",
      label: "Crosswind and drift",
      description: "A crosswind carries the airplane sideways, so its track drifts downwind of the intended course.",
    },
    {
      id: "wind-correction-angle",
      label: "Wind correction angle",
      description:
        "The number of degrees a pilot turns the heading into the wind, called crabbing, so the track stays on the course.",
    },
    {
      id: "groundspeed-wind",
      label: "Wind and groundspeed",
      description: "A headwind lowers groundspeed and a tailwind raises it, while true airspeed stays the same.",
    },
  ],
  references: [{ ...PHAK, section: "Chapter 16: Navigation" }],
  steps: [
    {
      type: "concept",
      id: "wind-blows-from",
      title: "Wind is named for where it comes from",
      body: [
        "Wind is always reported as the direction it blows **from**, in degrees, followed by its speed in knots. A wind of 270° at 15 kt comes from the west and blows toward the east. A wind from 360° comes from the north and blows toward the south.",
        "Which north? Written weather reports and forecasts, including the **winds aloft forecast** you use for planning, give wind direction from **true north**. Wind given to you for takeoff and landing by a control tower or on an airport's recorded **ATIS** broadcast uses **magnetic north**, so it lines up with the runway numbers.",
      ],
      visual: {
        name: "compass-rose",
        props: { windFrom: 270 },
        alt: "Compass rose with a wind arrow blowing from the west side of the rose toward the east.",
      },
      callouts: [
        {
          kind: "note",
          title: "Winds in this course",
          text: "Every example wind in PilotPip's fictional training area is given in degrees true, just like a winds aloft forecast.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav6-wind-arrow",
        format: "image-choice",
        conceptIds: ["wind-direction-reporting"],
        prompt: "The arrow on this compass rose shows the wind. How should this wind be reported?",
        visual: {
          name: "compass-rose",
          props: { windFrom: 45 },
          alt: "Compass rose with a wind arrow that starts on the northeast side of the rose and points toward the southwest.",
        },
        options: [
          { id: "from-045", text: "Wind from 045°" },
          {
            id: "from-225",
            text: "Wind from 225°",
            feedback: "225° is where the wind is going. Wind is always reported by the direction it comes from.",
          },
          {
            id: "from-135",
            text: "Wind from 135°",
            feedback: "135° is southeast. Look at where the arrow starts: on the northeast side of the rose.",
          },
        ],
        answer: "from-045",
        explanation:
          "Wind is named for where it comes from. This arrow starts at the northeast, so it is a wind from 045°, blowing toward the southwest.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "crosswind-causes-drift",
      title: "A crosswind makes you drift",
      body: [
        "As you saw with heading and track, an airplane flies inside a moving mass of air. When the wind blows across your course, the whole air mass, and the airplane with it, is carried sideways. This sideways movement is called **drift**.",
        "Suppose you point the nose straight along a course of 090° while a wind blows from the north. Your actual path over the ground, your **track**, slides to the south of the course line. An airplane always drifts **downwind**, away from the side the wind comes from.",
      ],
      visual: {
        name: "compass-rose",
        props: { heading: 90, course: 90, windFrom: 360 },
        alt: "Compass rose with the airplane's nose pointed at 090°, a dashed 090° course line, and a wind arrow blowing from the north.",
      },
      callouts: [
        {
          kind: "note",
          text: "Drift is not a pilot mistake. It happens to every airplane in a crosswind, which is exactly why pilots plan a correction for it.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav6-drift-direction",
        format: "multiple-choice",
        conceptIds: ["crosswind-drift"],
        prompt:
          "You hold a heading of 180° along a 180° course. The wind is from 090° and you make no correction. Where will your track go?",
        options: [
          { id: "west", text: "West of the course line" },
          {
            id: "east",
            text: "East of the course line",
            feedback: "The wind comes from the east, so it pushes the airplane west. Drift is always downwind.",
          },
          {
            id: "on-course",
            text: "Exactly along the course line",
            feedback:
              "Only a wind straight down the nose or straight from behind leaves the track on course without a correction. A wind from the side always causes drift.",
          },
        ],
        answer: "west",
        explanation:
          "An east wind blows toward the west, so it carries a southbound airplane west of its course. Without a correction, the track drifts downwind.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "crab-into-the-wind",
      title: "Crab into the wind",
      body: [
        "To stay on course in a crosswind, turn the nose partly **into the wind**. The airplane then moves slightly sideways through the air, and that cancels the wind's push. Pilots call this **crabbing**.",
        "The number of degrees you turn is the **wind correction angle (WCA)**. Wind from the left: correct to the left by subtracting the WCA from the course. Wind from the right: correct to the right by adding it. The result is your **heading**. In the eastbound example, a 20 kt north wind needs about 11° left, a heading of about 079°.",
        "A stronger crosswind or a slower airplane needs a bigger correction. A wind straight down the nose or straight from behind needs no correction at all.",
      ],
      visual: {
        name: "wind-triangle",
        props: { course: 90, tas: 105, windFrom: 360, windSpeed: 20 },
        alt: "Wind triangle for a 090° true course with a 20 kt wind from the north, showing the heading vector turned left into the wind.",
      },
      callouts: [
        {
          kind: "simplified",
          text: "Finding the exact WCA means solving the wind triangle, which pilots do with an E6B flight computer or an app. You don't need that math here. The route planner later in this subject solves it for you and lists its assumptions.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav6-identify-wind-vector",
        format: "identify",
        conceptIds: ["crosswind-drift", "wind-correction-angle"],
        prompt: "Select the vector that shows the moving air the pilot is correcting for.",
        visual: {
          name: "wind-triangle",
          props: { course: 356, tas: 105, windFrom: 270, windSpeed: 15 },
          alt: "Wind triangle with numbered markers on the course line, the heading vector and the wind vector.",
        },
        answer: "wind-vector",
        explanation:
          "The wind vector shows the direction and speed of the moving air. It is what causes drift, and the wind correction angle exists to cancel its sideways push.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "nav6-correct-heading",
        format: "multiple-choice",
        conceptIds: ["wind-correction-angle", "crosswind-drift"],
        prompt:
          "In the fictional training area, the true course from Alder Field (ALD) to Fairhaven (FHV) is 356°. The wind is 270° at 15 kt and true airspeed is 105 kt. The wind triangle gives a WCA of 8°. Which true heading should you fly?",
        options: [
          { id: "h348", text: "348°" },
          {
            id: "h004",
            text: "004°",
            feedback: "That turns the nose away from the west wind, so the drift to the east would get worse.",
          },
          {
            id: "h356",
            text: "356°",
            feedback: "Flying the course as your heading ignores the wind. The west wind would carry you east of course.",
          },
          {
            id: "h270",
            text: "270°",
            feedback: "Pointing straight into the wind would fly you west, nowhere near Fairhaven. The correction is only 8°.",
          },
        ],
        answer: "h348",
        explanation:
          "Flying north, a west wind comes from your left, so you correct to the left, into the wind: 356° - 8° = 348°.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "wind-and-groundspeed",
      title: "Wind changes your groundspeed",
      body: [
        "Your **true airspeed** is your speed through the air. Your **groundspeed** is your speed over the ground, and it decides how long a trip takes.",
        "A **headwind** blows against you and lowers groundspeed. A **tailwind** pushes you along and raises it. For a direct headwind or tailwind, simply subtract or add the wind speed. A wind straight across the course lowers groundspeed slightly: in the eastbound example, about 103 kt instead of 105 kt.",
      ],
      visual: {
        name: "compass-rose",
        props: { heading: 360, course: 360, windFrom: 360 },
        alt: "Compass rose with the airplane heading north along a 360° course and a wind arrow blowing from the north, a direct headwind.",
      },
      callouts: [
        {
          kind: "example",
          title: "Direct headwind",
          text: "The example trainer cruises at 105 kt true airspeed. Into a direct 20 kt headwind, its groundspeed is 105 - 20 = 85 kt. With a direct 20 kt tailwind instead, it would be 105 + 20 = 125 kt.",
        },
        {
          kind: "safety",
          text: "The winds in these lessons are fictional examples for practice. For a real flight, get winds from an official weather briefing, and expect the actual wind to differ from the forecast.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav6-tailwind-groundspeed",
        format: "numeric",
        conceptIds: ["groundspeed-wind"],
        prompt:
          "The example trainer cruises at 105 kt true airspeed with a direct tailwind of 15 kt. What is its groundspeed? Give a whole number of knots.",
        given: [
          { label: "True airspeed", value: "105 kt" },
          { label: "Wind", value: "15 kt, directly from behind" },
        ],
        answer: 120,
        tolerance: 1,
        unit: "kt",
        explanation:
          "A direct tailwind adds straight to your speed over the ground: 105 + 15 = 120 kt. Your speed through the air is still 105 kt.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "nav6-drift-scenario",
        format: "scenario",
        conceptIds: ["crosswind-drift", "wind-correction-angle"],
        scenario:
          "Mei is flying the fictional training-area route from Alder Field (ALD) to Fairhaven (FHV), true course 356°. She is holding her planned true heading of 348°, which includes an 8° correction for the forecast wind of 270° at 15 kt. Checkpoints show she is still slowly drifting east of the course line.",
        prompt: "What should Mei do?",
        options: [
          {
            id: "more-correction",
            text: "Return to the course line, then hold a heading a few degrees farther left than 348°",
          },
          {
            id: "remove-correction",
            text: "Turn right to 356°, because the correction must be wrong",
            feedback:
              "Removing the correction would make the eastward drift worse. Mei needs more correction into the west wind, not less.",
          },
          {
            id: "trust-forecast",
            text: "Keep holding 348°, because the planned heading came from the forecast",
            feedback:
              "A forecast is only an estimate. Her checkpoints show the real wind is pushing harder, so the heading must change.",
          },
          {
            id: "face-the-wind",
            text: "Turn left to 270° and fly into the wind until she is back on course",
            feedback:
              "Pointing straight into the wind would stop her progress toward Fairhaven. A few extra degrees of correction is enough.",
          },
        ],
        answer: "more-correction",
        explanation:
          "Still drifting east means the west wind is stronger than forecast or blowing more across her course. She should regain the course line, crab a few more degrees into the wind, and check again at the next checkpoint.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "nav6-p-atis-magnetic",
      format: "true-false",
      conceptIds: ["wind-direction-reporting"],
      prompt:
        "The wind direction on an airport's ATIS broadcast is measured from true north, just like a winds aloft forecast.",
      answer: false,
      explanation:
        "False. Winds aloft forecasts use true north, but wind given for takeoff and landing by a tower or ATIS uses magnetic north, so it lines up with the runway numbers.",
      difficulty: 1,
    },
    {
      id: "nav6-p-wind-from-south",
      format: "multiple-choice",
      conceptIds: ["wind-direction-reporting"],
      prompt: "A winds aloft forecast shows a wind of 180° at 10 kt. What does that mean?",
      options: [
        { id: "from-south-true", text: "Wind blowing from the south (true) at 10 kt" },
        {
          id: "toward-south",
          text: "Wind blowing toward the south at 10 kt",
          feedback: "Wind is reported by where it comes from, so 180° means it blows from the south.",
        },
        {
          id: "from-south-magnetic",
          text: "Wind blowing from the south (magnetic) at 10 kt",
          feedback: "Winds aloft forecasts use true north. Magnetic is used for wind given for takeoff and landing.",
        },
      ],
      answer: "from-south-true",
      explanation: "A winds aloft forecast gives the direction the wind comes from, in degrees true, and its speed in knots.",
      difficulty: 1,
    },
    {
      id: "nav6-p-identify-course-line",
      format: "identify",
      conceptIds: ["wind-correction-angle"],
      prompt: "Select the line that the wind correction angle is measured from.",
      visual: {
        name: "wind-triangle",
        props: { course: 180, tas: 105, windFrom: 270, windSpeed: 15 },
        alt: "Wind triangle with numbered markers on the course line, the heading vector and the wind vector.",
      },
      answer: "course-line",
      explanation:
        "The wind correction angle is the angle between the course line and the heading vector. It tells you how many degrees to turn the nose away from the course, into the wind.",
      difficulty: 2,
    },
    {
      id: "nav6-p-headwind-groundspeed",
      format: "numeric",
      conceptIds: ["groundspeed-wind"],
      prompt:
        "An airplane cruises at 110 kt true airspeed into a direct headwind of 18 kt. What is its groundspeed? Give a whole number of knots.",
      given: [
        { label: "True airspeed", value: "110 kt" },
        { label: "Wind", value: "18 kt, directly on the nose" },
      ],
      answer: 92,
      tolerance: 1,
      unit: "kt",
      explanation: "A direct headwind subtracts straight from your speed over the ground: 110 - 18 = 92 kt.",
      difficulty: 2,
    },
    {
      id: "nav6-p-headwind-no-wca",
      format: "true-false",
      conceptIds: ["wind-correction-angle", "groundspeed-wind"],
      prompt: "A direct headwind requires a large wind correction angle to stay on course.",
      answer: false,
      explanation:
        "False. A wind straight down the nose does not push you sideways, so no correction is needed. It only lowers your groundspeed.",
      difficulty: 2,
    },
    {
      id: "nav6-p-bigger-wca",
      format: "multiple-choice",
      conceptIds: ["wind-correction-angle"],
      prompt: "Which change would make the wind correction angle larger?",
      options: [
        { id: "stronger-crosswind", text: "A stronger wind blowing straight across the course" },
        {
          id: "stronger-tailwind",
          text: "A stronger wind blowing straight from behind",
          feedback: "A direct tailwind raises groundspeed but does not push the airplane sideways, so it needs no correction.",
        },
        {
          id: "faster-airplane",
          text: "A faster true airspeed with the same crosswind",
          feedback:
            "A faster airplane gets pushed aside less for each mile it flies, so it needs a smaller correction, not a larger one.",
        },
      ],
      answer: "stronger-crosswind",
      explanation:
        "The WCA grows when the crosswind is stronger or the airplane is slower. That is why slow airplanes on windy days can need large corrections.",
      difficulty: 3,
    },
  ],
};

export default lesson;
