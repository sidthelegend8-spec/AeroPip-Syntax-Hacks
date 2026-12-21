import { ACS_PRIVATE, PHAK } from "../../references";

const lesson = {
  id: "route-planning-practice",
  subjectId: "navigation",
  order: 9,
  title: "Route Planning Practice",
  summary: "Put it all together: plan a route in the fictional training area, leg by leg.",
  objective:
    "Choose good checkpoints, follow the planning sequence to fill in a navigation log, use the route planner to compare winds, and make a sound go/no-go decision.",
  estimatedMinutes: 10,
  concepts: [
    {
      id: "checkpoints",
      label: "Selecting checkpoints",
      description:
        "Easy-to-identify features, usually 10 to 20 NM apart, that let you confirm your position and measure groundspeed.",
    },
    {
      id: "navigation-log",
      label: "The navigation log",
      description:
        "A form that organizes course, wind correction, heading, distance, groundspeed, time and fuel for each leg of a flight.",
    },
    {
      id: "route-planning-sequence",
      label: "Planning sequence",
      description:
        "The logical order of planning steps, from choosing the route to checking fuel reserves and getting a final briefing.",
    },
    {
      id: "go-no-go-planning",
      label: "Planning decisions",
      description: "Deciding whether to go by checking the weather, the fuel, the pilot's fitness and the aircraft.",
    },
  ],
  references: [
    { ...PHAK, section: "Chapter 16: Navigation" },
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task D: Cross-Country Flight Planning" },
  ],
  steps: [
    {
      type: "concept",
      id: "choose-checkpoints",
      title: "Choose good checkpoints",
      body: [
        "A **checkpoint** is a feature on the ground that you plan to fly over or past. Good ones are easy to spot from the air and hard to confuse: towns, large lakes, highways, railroads, rivers and the places where they cross.",
        "Space checkpoints about **10 to 20 NM** apart so you can confirm your position often and time your groundspeed between them. Pick the first one a few miles after departure, and look at what surrounds each feature: one big lake beside a highway beats one small pond among dozens.",
      ],
      visual: {
        name: "route-map",
        props: { from: "ALD", to: "EGL" },
        alt: "Map of the fictional PilotPip training area with a route drawn northeast from Alder Field to Eagle Lake.",
      },
      callouts: [
        {
          kind: "note",
          text: "The training-area map is a simplified illustration. On a real flight, you choose checkpoints from the features printed along your course line on a current sectional chart.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav9-best-checkpoint",
        format: "multiple-choice",
        conceptIds: ["checkpoints"],
        prompt: "Which of these would make the best VFR checkpoint?",
        options: [
          { id: "town-crossing", text: "A town where a highway crosses a river" },
          {
            id: "small-pond",
            text: "One small pond in an area dotted with many similar ponds",
            feedback: "From the air, one small pond looks like all the others, so it is easy to pick the wrong one.",
          },
          {
            id: "county-line",
            text: "A county line printed on a road map",
            feedback: "Boundary lines are not visible from the air. A checkpoint must be a feature you can actually see.",
          },
        ],
        answer: "town-crossing",
        explanation:
          "A good checkpoint is easy to see and hard to confuse. A town with a highway and a river crossing gives you several features that confirm one another.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "the-nav-log",
      title: "The navigation log",
      body: [
        "A **navigation log**, or nav log, is a form that organizes your whole plan, one row for each leg between checkpoints. For each leg it records the course, the wind, the **wind correction angle**, the heading, the distance, the groundspeed, the **estimated time en route (ETE)** and the fuel.",
        "In flight, you write down the **actual** time you pass each checkpoint. Comparing actual times with planned ones shows your real groundspeed and warns you early if you are falling behind schedule or using more fuel than planned.",
      ],
      callouts: [
        {
          kind: "note",
          text: "Nav log layouts vary between flight schools and apps, but they all hold the same core information.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav9-match-nav-log",
        format: "match",
        conceptIds: ["navigation-log", "checkpoints"],
        prompt: "Match each nav log entry with what it records.",
        pairs: [
          { id: "true-course", term: "True course", definition: "Direction of the planned line on the chart, from true north" },
          { id: "wca", term: "Wind correction angle", definition: "Degrees the heading is turned into the wind to hold the course" },
          { id: "groundspeed", term: "Groundspeed", definition: "Speed over the ground, used to work out the leg time" },
          { id: "ete", term: "ETE", definition: "Planned time to fly the leg" },
          { id: "checkpoint", term: "Checkpoint", definition: "Visible ground feature that marks the end of a leg" },
        ],
        explanation:
          "Each nav log row links these together: the course and wind give the heading and groundspeed, and the groundspeed gives the time to the next checkpoint.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "planning-sequence",
      title: "The planning sequence",
      body: [
        "Planning follows a logical order, because each step needs the answer from the one before. First, choose the **route** and pick **checkpoints**. Then draw the course line and **measure** the true course and distance of each leg.",
        "Next, get the forecast **winds** for your cruising altitude and solve the wind triangle for the wind correction angle, heading and **groundspeed**. Distance and groundspeed give the **time** for each leg, and time gives the **fuel**.",
        "Finally, **check the reserve** against your usable fuel, get an up-to-date weather briefing, file a flight plan (strongly recommended for VFR cross-country flights, though usually not required) and make your go/no-go decision.",
      ],
      callouts: [
        {
          kind: "simplified",
          text: "Pilots also look at the weather at the very start, to see whether the trip is reasonable at all. This sequence focuses on the calculations in between.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav9-order-planning",
        format: "order",
        conceptIds: ["route-planning-sequence"],
        prompt: "Put these flight planning steps in order, from first to last.",
        items: [
          { id: "route", text: "Choose the route and select checkpoints" },
          { id: "measure", text: "Measure the true course and distance of each leg" },
          { id: "winds", text: "Use the forecast winds to find WCA, heading and groundspeed" },
          { id: "time", text: "Divide each leg's distance by its groundspeed to get the time" },
          { id: "fuel", text: "Work out the fuel and check it against the required reserve" },
          { id: "brief", text: "Get an updated weather briefing and file a flight plan" },
        ],
        explanation:
          "Each step depends on the one before: you need the course to apply the wind, the groundspeed to find the time, and the time to find the fuel. The final briefing comes last, closest to departure.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "worked-example",
      title: "Worked example: Fairhaven to Dunmore",
      body: [
        "Here is one leg in the fictional training area, worked the same way the route planner does it. **Fairhaven (FHV) to Dunmore Regional (DNM)** is 67.3 NM on a true course of 042°. The example wind is 360° at 20 kt (true), and true airspeed is 105 kt.",
        "The wind comes from the left front, so the wind triangle gives a **WCA of 7° left**: true heading 042° - 7° = **035°**. With 8°E variation, the magnetic heading is 035° - 8° = **027°**. The partial headwind lowers groundspeed to **89 kt**.",
        "Time: 67.3 ÷ 89 = 0.76 h, about **45 min**. Fuel: 45 min at 8 gph = **6.0 gal**. Adding the 30-minute day reserve of 4 gal gives **10.0 gal**, well within the trainer's 38 gal usable.",
      ],
      visual: {
        name: "route-map",
        props: { from: "FHV", to: "DNM" },
        alt: "Map of the fictional PilotPip training area with a route drawn northeast from Fairhaven to Dunmore Regional.",
      },
      callouts: [
        {
          kind: "example",
          title: "Nav log row: FHV to DNM",
          text: "TC 042°, MC 034°, wind 360° at 20 kt, WCA 7° left, TH 035°, MH 027°, 67.3 NM, GS 89 kt, ETE 45 min, fuel 6.0 gal (10.0 gal with the day reserve).",
        },
        {
          kind: "simplified",
          text: "Assumptions: steady wind and true airspeed for the whole leg, 8°E variation everywhere, no compass deviation, and no extra fuel for taxi or climb. Real plans add those details.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav9-dnm-egl-ete",
        format: "numeric",
        conceptIds: ["navigation-log", "time-en-route"],
        prompt:
          "Fill in the time column of your nav log for the leg from Dunmore Regional (DNM) to Eagle Lake (EGL) in the fictional training area. What is the estimated time en route? Round to the nearest minute.",
        given: [
          { label: "Distance", value: "94.9 NM" },
          { label: "True course", value: "108°" },
          { label: "Wind (example, degrees true)", value: "360° at 20 kt" },
          { label: "True airspeed", value: "105 kt" },
          { label: "Groundspeed (from the wind triangle)", value: "110 kt" },
          { label: "Assumptions", value: "Steady wind and airspeed, no climb or descent" },
        ],
        answer: 52,
        tolerance: 1,
        unit: "min",
        explanation:
          "94.9 ÷ 110 = 0.86 h, and 0.86 × 60 is about 52 min. Groundspeed beats true airspeed here because, on a course of 108°, the north wind is partly behind you.",
        difficulty: 2,
      },
    },
    {
      type: "interactive",
      id: "try-the-route-planner",
      title: "Try the route planner",
      widget: "route-planner",
      body: [
        "Plan **Alder Field (ALD) to Eagle Lake (EGL)** with **Calm** wind. Note the true course, groundspeed, time en route and fuel.",
        "Now switch the wind to **360° at 20 kt** and compare. Which way does the heading change, and how much longer does the trip take? Then reverse the route, EGL to ALD, with the same wind and see what a tailwind does.",
        "The airfields and winds are fictional examples for practice, not live weather. Read the assumptions listed with the results to see exactly what the planner includes.",
      ],
    },
    {
      type: "concept",
      id: "go-or-no-go",
      title: "Go or no-go",
      body: [
        "A finished nav log is not a decision to fly. Before every flight, check four things. **Weather**: current and forecast conditions along the route and at the destination. **Fuel**: enough usable fuel for the plan plus a reserve. **Fitness**: are you rested, healthy and unimpaired? **Aircraft**: is it airworthy, with its inspections and documents in order?",
        "If any one of them is not right, the answer is no-go, or change the plan: delay, choose another route or destination, or add a fuel stop. Deciding on the ground is far easier than deciding in the air.",
      ],
      callouts: [
        {
          kind: "safety",
          text: "This lesson and the route planner use fictional example data for practice. For real flights, use current charts, an official weather briefing and your flight instructor's guidance.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav9-weather-decision",
        format: "scenario",
        conceptIds: ["go-no-go-planning"],
        scenario:
          "Marcus has finished his nav log for a day VFR flight from Fairhaven (FHV) to Dunmore Regional (DNM) in the fictional training area. His fuel, the airplane and his own fitness all check out. His final weather briefing says low clouds and poor visibility are forecast to reach Dunmore Regional around his planned arrival time.",
        prompt: "What is the best decision?",
        options: [
          { id: "delay-or-replan", text: "Delay the flight, or re-plan to a destination with good weather" },
          {
            id: "go-and-see",
            text: "Go now, and turn back if the clouds look bad",
            feedback:
              "Weather can close in around you, and turning back may not be an option by then. Make the decision on the ground, while you have time and choices.",
          },
          {
            id: "fly-lower",
            text: "Go, and fly lower under the clouds if needed",
            feedback:
              "Pushing lower under lowering clouds leaves little room for terrain and obstacles and is a well-known path to accidents.",
          },
          {
            id: "three-of-four",
            text: "Go, because the fuel, the airplane and the pilot are all fine",
            feedback: "All four areas must check out. Good fuel and a good airplane do not make up for bad weather.",
          },
        ],
        answer: "delay-or-replan",
        explanation:
          "A go decision needs every area to be acceptable. With poor weather forecast at the destination, the safe choice is to delay or change the plan before takeoff.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "nav9-p-checkpoint-spacing",
      format: "multiple-choice",
      conceptIds: ["checkpoints"],
      prompt: "About how far apart are VFR checkpoints usually chosen?",
      options: [
        { id: "10-20", text: "About 10 to 20 NM" },
        {
          id: "1-2",
          text: "About 1 to 2 NM",
          feedback:
            "Checkpoints that close together keep your eyes on the chart instead of outside, and leave too little time to measure groundspeed well.",
        },
        {
          id: "60-80",
          text: "About 60 to 80 NM",
          feedback: "With checkpoints that far apart, a drift or heading error could grow large before you notice it.",
        },
      ],
      answer: "10-20",
      explanation:
        "Checkpoints about 10 to 20 NM apart let you confirm your position regularly and give enough time between them to measure groundspeed.",
      difficulty: 1,
    },
    {
      id: "nav9-p-nav-log-in-flight",
      format: "true-false",
      conceptIds: ["navigation-log"],
      prompt: "A navigation log is filled in only before the flight; nothing is written on it in the air.",
      answer: false,
      explanation:
        "False. In flight you record the actual times you pass checkpoints, which lets you compare them with the plan and update your groundspeed, times and fuel.",
      difficulty: 1,
    },
    {
      id: "nav9-p-course-before-wind",
      format: "multiple-choice",
      conceptIds: ["route-planning-sequence", "wind-correction-angle"],
      prompt: "Why must you measure the true course before you can work out the wind correction angle?",
      options: [
        { id: "angle-to-course", text: "Because the WCA depends on the angle between the wind and the course" },
        {
          id: "forecast-timing",
          text: "Because winds aloft forecasts are only issued after you measure a course",
          feedback: "Forecasts are issued on a schedule, whatever you are planning. The reason is how the wind meets your course.",
        },
        {
          id: "distance-only",
          text: "Because the WCA depends only on the length of the leg",
          feedback: "Leg length affects the time, not the WCA. The WCA depends on the wind's angle to the course and its strength.",
        },
      ],
      answer: "angle-to-course",
      explanation:
        "The same wind can be a crosswind on one course and a headwind on another, so you need the course first to know how the wind affects you.",
      difficulty: 2,
    },
    {
      id: "nav9-p-match-go-no-go",
      format: "match",
      conceptIds: ["go-no-go-planning"],
      prompt: "Match each go/no-go area with what you check.",
      pairs: [
        { id: "weather", term: "Weather", definition: "Current and forecast conditions along the route and at the destination" },
        { id: "fuel", term: "Fuel", definition: "Enough usable fuel for the trip plus the required reserve" },
        { id: "fitness", term: "Fitness", definition: "A pilot who is rested, healthy and not impaired" },
        { id: "aircraft", term: "Aircraft", definition: "Airworthy, with required inspections and documents in order" },
      ],
      explanation: "A go decision needs all four areas to check out. If any one fails, delay or change the plan.",
      difficulty: 2,
    },
    {
      id: "nav9-p-fitness-scenario",
      format: "scenario",
      conceptIds: ["go-no-go-planning"],
      scenario:
        "Taylor's nav log is complete, the weather is good and the airplane is ready. But Taylor woke up with a fever and took a cold medicine whose label warns that it may cause drowsiness.",
      prompt: "What should Taylor do?",
      options: [
        { id: "postpone", text: "Postpone the flight until recovered and free of the medicine's effects" },
        {
          id: "short-flight",
          text: "Fly, but keep the trip short",
          feedback: "A short flight still needs a pilot who is alert. Illness and drowsy medicine affect judgment on any flight.",
        },
        {
          id: "bring-friend",
          text: "Fly, and bring a friend to help watch for traffic",
          feedback: "A passenger cannot make up for an impaired pilot. The pilot must be fit to fly.",
        },
      ],
      answer: "postpone",
      explanation:
        "Fitness is one of the four go/no-go checks. With a fever and a medicine that can cause drowsiness, the safe choice is not to fly until fully well.",
      difficulty: 2,
    },
    {
      id: "nav9-p-egl-ald-fuel",
      format: "numeric",
      conceptIds: ["navigation-log", "fuel-required"],
      prompt:
        "Complete the fuel column for the leg from Eagle Lake (EGL) to Alder Field (ALD) in the fictional training area. What is the fuel required, including the day VFR reserve? Round to the nearest tenth of a gallon.",
      given: [
        { label: "Distance", value: "164.0 NM" },
        { label: "Wind (example, degrees true)", value: "360° at 20 kt" },
        { label: "Groundspeed (from the wind triangle)", value: "116 kt" },
        { label: "Fuel burn", value: "8 gph" },
        { label: "Reserve", value: "30 min at normal cruise (day VFR)" },
        { label: "Taxi and climb allowance", value: "Not included (simplified)" },
      ],
      answer: 15.3,
      tolerance: 0.3,
      unit: "gal",
      explanation:
        "Time: 164.0 ÷ 116 × 60 = about 85 min. Trip fuel: 85 ÷ 60 × 8 = 11.3 gal. Add the 4 gal day reserve: 11.3 + 4 = 15.3 gal.",
      difficulty: 3,
    },
  ],
};

export default lesson;
