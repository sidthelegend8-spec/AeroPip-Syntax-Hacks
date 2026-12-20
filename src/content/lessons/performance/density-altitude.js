import { ACS_PRIVATE, PHAK } from "../../references";

const lesson = {
  id: "density-altitude",
  subjectId: "performance",
  order: 5,
  title: "Density Altitude",
  summary: "Turn the field elevation, altimeter setting and temperature into density altitude, the height your airplane feels.",
  objective:
    "Find pressure altitude from the field elevation and altimeter setting, find the standard temperature, estimate density altitude, and explain how heat, height and humidity reduce performance.",
  estimatedMinutes: 12,
  concepts: [
    {
      id: "pressure-altitude",
      label: "Pressure altitude",
      description:
        "The altitude the altimeter shows when it is set to the standard pressure of 29.92 inHg. As a rule of thumb it is the field elevation plus 1,000 ft for each inch of mercury below 29.92.",
    },
    {
      id: "standard-temperature",
      label: "Standard temperature",
      description:
        "In the standard atmosphere it is 15 °C at sea level, and about 2 °C cooler for each 1,000 ft of altitude.",
    },
    {
      id: "density-altitude",
      label: "Density altitude",
      description:
        "Pressure altitude corrected for a nonstandard temperature: the altitude at which the airplane performs. A rule of thumb adds about 120 ft for each °C above standard.",
    },
    {
      id: "humidity-effects",
      label: "Humidity",
      description:
        "Water vapor is lighter than dry air, so humid air is less dense. Humidity raises density altitude a little, most of all on hot days.",
    },
    {
      id: "high-hot-humid",
      label: "High, hot and humid",
      description:
        "High elevation, high temperature and high humidity all thin the air, so the engine makes less power, the propeller and wing work less well, takeoffs are longer and climbs are weaker.",
    },
  ],
  references: [
    { ...PHAK, section: "Chapter 4: Principles of Flight (Atmosphere; Pressure Altitude; Density Altitude; Effect of Humidity (Moisture) on Density)" },
    { ...PHAK, section: "Chapter 11: Aircraft Performance (Density Altitude; Effects of Pressure, Temperature and Humidity on Density)" },
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task F: Performance and Limitations (density altitude)" },
  ],
  steps: [
    {
      type: "concept",
      id: "thin-air",
      title: "Airplanes run on air",
      body: [
        "Almost everything an airplane does depends on air. The **wing** makes lift from it, the **propeller** pushes against it, and the **engine** burns it with fuel. The denser the air, the better all three work.",
        "Air gets thinner as you go **higher**, as it gets **hotter**, and as it gets more **humid**. On a thin-air day, an airplane can perform as if the airport were thousands of feet higher than it really is.",
        "Pilots sum this up in one number, **density altitude**: the altitude the airplane feels. To find it, you first need two other numbers, pressure altitude and standard temperature.",
      ],
    },
    {
      type: "concept",
      id: "pressure-altitude",
      title: "Pressure altitude",
      body: [
        "Air pressure changes from day to day. To compare days fairly, pilots use a standard pressure of **29.92 inHg** (inches of mercury). **Pressure altitude** is the altitude your altimeter shows when you set it to 29.92.",
        "Pressure drops by about 1 inch of mercury for each 1,000 ft you climb. So when the local altimeter setting is **lower** than 29.92, the pressure altitude is **higher** than the field elevation, and the other way around.",
        "The rule of thumb: **pressure altitude = field elevation + (29.92 − altimeter setting) × 1,000**.",
      ],
      callouts: [
        {
          kind: "simplified",
          text: "The 1,000 ft per inch rule is close enough near the ground. A flight computer, an app, or simply setting 29.92 in the altimeter gives a more exact pressure altitude.",
        },
        {
          kind: "example",
          title: "Example data, not live weather",
          text: "At fictional Birch Point (BCH, elevation 1,150 ft) the altimeter setting is 29.72. 29.92 − 29.72 = 0.20, and 0.20 × 1,000 = 200 ft. Pressure altitude = 1,150 + 200 = 1,350 ft.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf5-pressure-altitude",
        format: "numeric",
        conceptIds: ["pressure-altitude"],
        prompt: "Fictional Eagle Lake (EGL) sits at 980 ft. The altimeter setting is 30.12 inHg. What is the pressure altitude?",
        given: [
          { label: "Field elevation", value: "980 ft" },
          { label: "Altimeter setting", value: "30.12 inHg" },
          { label: "Data", value: "Example, not live weather" },
        ],
        answer: 780,
        tolerance: 10,
        unit: "ft",
        explanation:
          "29.92 − 30.12 = −0.20, and −0.20 × 1,000 = −200 ft. Pressure altitude = 980 − 200 = 780 ft. A setting above 29.92 means higher pressure, so the airplane performs as if it were lower.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "standard-temperature",
      title: "Standard temperature",
      body: [
        "Performance charts are built around a **standard atmosphere**: at sea level the pressure is 29.92 inHg and the temperature is **15 °C**. In it, the temperature drops about **2 °C for each 1,000 ft** of altitude.",
        "So the **standard temperature** at any pressure altitude is: **15 − 2 × (pressure altitude in thousands of feet)**. At 3,000 ft it is 15 − 6 = 9 °C. At 7,500 ft it is 15 − 15 = 0 °C.",
        "Real days are rarely standard. What matters is how much **warmer or colder** the actual temperature is than standard for that altitude.",
      ],
      callouts: [
        {
          kind: "simplified",
          text: "The real standard lapse rate is 1.98 °C per 1,000 ft. Rounding it to 2 °C makes the mental math easy and changes the answer very little.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf5-standard-temp",
        format: "numeric",
        conceptIds: ["standard-temperature"],
        prompt: "What is the standard temperature at a pressure altitude of 6,000 ft?",
        given: [{ label: "Pressure altitude", value: "6,000 ft" }],
        answer: 3,
        tolerance: 1,
        unit: "°C",
        explanation: "Standard temperature = 15 − 2 × 6 = 15 − 12 = 3 °C.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "density-altitude",
      title: "Density altitude",
      body: [
        "**Density altitude** is pressure altitude corrected for a nonstandard temperature. It is the altitude in the standard atmosphere where the air is as thin as the air you are actually in, so it is the altitude your airplane **performs** at.",
        "A handy rule of thumb: density altitude rises about **120 ft for each °C** the temperature is above standard (and falls the same amount for each °C below). **Density altitude = pressure altitude + 120 × (actual temperature − standard temperature)**.",
        "On a hot day the difference is large. A field at 1,350 ft pressure altitude on a 30 °C afternoon has a standard temperature of about 12 °C. It is 18 °C warmer than standard, and 18 × 120 = 2,160 ft, so the density altitude is about 3,500 ft.",
      ],
      callouts: [
        {
          kind: "simplified",
          text: "The 120 ft per °C rule is an estimate. Flight manuals use charts, and flight computers, apps and many weather reports give density altitude directly.",
        },
        {
          kind: "note",
          text: "Performance charts usually ask for pressure altitude and temperature and do the density math for you. Knowing density altitude helps you sense how much the day will hurt.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf5-density-altitude",
        format: "numeric",
        conceptIds: ["density-altitude", "standard-temperature"],
        prompt:
          "The pressure altitude is 3,000 ft and the temperature is 27 °C. Using the rule of about 120 ft per °C above standard, what is the density altitude?",
        given: [
          { label: "Pressure altitude", value: "3,000 ft" },
          { label: "Temperature", value: "27 °C" },
        ],
        answer: 5160,
        tolerance: 100,
        unit: "ft",
        explanation:
          "Standard temperature at 3,000 ft is 15 − 6 = 9 °C. The day is 27 − 9 = 18 °C warmer than standard, and 18 × 120 = 2,160 ft. Density altitude = 3,000 + 2,160 = 5,160 ft.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "pf5-what-is-da",
        format: "multiple-choice",
        conceptIds: ["density-altitude"],
        prompt: "What does density altitude tell a pilot?",
        options: [
          { id: "performs", text: "The altitude the airplane will perform at, given today's pressure and temperature" },
          {
            id: "true-height",
            text: "The airplane's true height above sea level",
            feedback: "That is true altitude. Density altitude is about how thin the air is, not how high you really are.",
          },
          {
            id: "indicated",
            text: "The altitude the altimeter shows with the local altimeter setting",
            feedback: "That is indicated altitude. Density altitude also accounts for the temperature, which the altimeter does not.",
          },
        ],
        answer: "performs",
        explanation:
          "Density altitude is pressure altitude corrected for temperature. It tells you how thin the air is, so a field at 1,000 ft with a density altitude of 4,000 ft gives you the takeoff and climb of a field at 4,000 ft.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "humidity",
      title: "Humidity",
      body: [
        "Water vapor is **lighter** than the dry air it replaces, so **humid air is less dense** than dry air at the same temperature and pressure. More humidity means a higher density altitude.",
        "The FAA says humidity is usually not treated as an important factor in calculating density altitude, but it does contribute, and it matters most on **hot days**, because warm air can hold much more water vapor. In one FAA example, humid air raised the density altitude by almost 500 ft.",
        "The rule of thumb and most charts leave humidity out, so on a hot, sticky day expect the airplane to do a little worse than the numbers say.",
      ],
    },
    {
      type: "question",
      question: {
        id: "pf5-humid-air",
        format: "true-false",
        conceptIds: ["humidity-effects"],
        prompt: "At the same temperature and pressure, humid air is denser than dry air.",
        answer: false,
        explanation:
          "Water vapor is lighter than dry air, so humid air is less dense. That raises the density altitude and lowers performance a little, most of all on hot days.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "high-hot-humid",
      title: "High, hot and humid",
      body: [
        "Remember the three Hs: **high**, **hot** and **humid**. Each one thins the air and raises the density altitude, and together they can cut performance a lot.",
        "In thin air, a normal piston engine makes **less power**, the propeller makes **less thrust**, and the wing needs a **higher true airspeed** to make the same lift. The airspeed indicator still shows the usual numbers, but you are moving faster over the ground at liftoff. The result is a **longer takeoff roll** and a **weaker climb**.",
        "Pilots handle high density altitude by flying in the **cool of the morning**, carrying **less weight**, choosing a **longer runway**, and always checking the takeoff and climb charts for the actual conditions.",
      ],
      callouts: [
        {
          kind: "safety",
          text: "A takeoff that was easy on a cool morning can fail on a hot afternoon at the same field with the same load. Work out the density altitude before every hot-weather departure.",
        },
      ],
    },
    {
      type: "interactive",
      id: "try-density-panel",
      title: "Try the density altitude panel",
      widget: "load-and-balance-lab",
      body: [
        "Scroll to the **density altitude** panel in the lab. Set the field elevation, altimeter setting and temperature, and watch the pressure altitude, standard temperature and density altitude update, with the working for each.",
        "Try fictional Dunmore Regional (DNM) at 1,890 ft on a 35 °C afternoon, then on a 10 °C morning. Then lower the altimeter setting and see the pressure altitude climb. The lab uses the same simplified rules as this lesson.",
        "Example airplane only. Never use these numbers for a real flight; use your airplane's POH.",
      ],
    },
    {
      type: "question",
      question: {
        id: "pf5-hot-afternoon",
        format: "scenario",
        conceptIds: ["high-hot-humid", "density-altitude"],
        scenario:
          "You want to fly out of fictional Dunmore Regional (DNM, elevation 1,890 ft) with three people on board. It is 34 °C and humid this afternoon, and the forecast says 16 °C at 7 the next morning. Example data, not live weather.",
        prompt: "What is the smartest plan?",
        options: [
          { id: "morning", text: "Check the takeoff and climb charts, and plan to leave in the cool morning, lighter if needed" },
          {
            id: "now",
            text: "Leave now, because the field elevation is under 2,000 ft",
            feedback: "Field elevation alone is not the whole story. At 34 °C the density altitude here is over 4,000 ft.",
          },
          {
            id: "full-power",
            text: "Leave now and just use full power, which makes up for the heat",
            feedback: "You always take off at full power. In thin air the engine simply makes less of it, so full power does not make up for the heat.",
          },
        ],
        answer: "morning",
        explanation:
          "This afternoon the pressure altitude is about 1,890 ft and standard temperature is about 11 °C, so 34 °C is 23 °C above standard: roughly 1,890 + 2,760 = 4,650 ft of density altitude, plus a little more for the humidity. In the morning it is near 2,500 ft. Check the charts, and leave early or lighter.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "pf5-p-pressure-altitude",
      format: "numeric",
      conceptIds: ["pressure-altitude"],
      prompt: "Fictional Birch Point (BCH) sits at 1,150 ft. The altimeter setting is 29.62 inHg. What is the pressure altitude?",
      given: [
        { label: "Field elevation", value: "1,150 ft" },
        { label: "Altimeter setting", value: "29.62 inHg" },
        { label: "Data", value: "Example, not live weather" },
      ],
      answer: 1450,
      tolerance: 10,
      unit: "ft",
      explanation: "29.92 − 29.62 = 0.30, and 0.30 × 1,000 = 300 ft. Pressure altitude = 1,150 + 300 = 1,450 ft.",
      difficulty: 2,
    },
    {
      id: "pf5-p-standard-sea-level",
      format: "multiple-choice",
      conceptIds: ["standard-temperature"],
      prompt: "In the standard atmosphere, what are the temperature and pressure at sea level?",
      options: [
        { id: "standard", text: "15 °C and 29.92 inHg" },
        {
          id: "zero",
          text: "0 °C and 29.92 inHg",
          feedback: "0 °C is the freezing point of water. The standard sea-level temperature is 15 °C.",
        },
        {
          id: "twenty",
          text: "20 °C and 30.00 inHg",
          feedback: "Both numbers are off. Standard sea level is 15 °C and 29.92 inHg.",
        },
      ],
      answer: "standard",
      explanation:
        "The standard atmosphere starts at 15 °C and 29.92 inHg at sea level, and cools about 2 °C per 1,000 ft. Performance charts are built around it.",
      difficulty: 1,
    },
    {
      id: "pf5-p-cold-day",
      format: "numeric",
      conceptIds: ["density-altitude", "standard-temperature"],
      prompt:
        "On a winter day the pressure altitude is 4,000 ft and the temperature is −3 °C. Using the rule of about 120 ft per °C, what is the density altitude?",
      given: [
        { label: "Pressure altitude", value: "4,000 ft" },
        { label: "Temperature", value: "−3 °C" },
      ],
      answer: 2800,
      tolerance: 100,
      unit: "ft",
      explanation:
        "Standard temperature at 4,000 ft is 15 − 8 = 7 °C. The day is −3 − 7 = −10 °C, so 10 °C colder than standard, and 10 × 120 = 1,200 ft. Density altitude = 4,000 − 1,200 = 2,800 ft. Cold air is dense, so the airplane performs better.",
      difficulty: 3,
    },
    {
      id: "pf5-p-thin-air-effects",
      format: "match",
      conceptIds: ["high-hot-humid", "density-altitude"],
      prompt: "Match each part of the airplane to what a high density altitude does to it.",
      pairs: [
        { id: "engine", term: "Engine", definition: "Makes less power, because each breath of air holds less oxygen" },
        { id: "propeller", term: "Propeller", definition: "Makes less thrust, because it bites thinner air" },
        { id: "wing", term: "Wing", definition: "Needs a higher true airspeed to lift the same weight" },
        { id: "takeoff", term: "Takeoff and climb", definition: "Longer ground roll and a slower climb" },
      ],
      explanation:
        "Thin air hurts the engine, the propeller and the wing at once. Less power and thrust, plus a higher true airspeed needed to fly, add up to longer takeoffs and weaker climbs.",
      difficulty: 2,
    },
    {
      id: "pf5-p-lower-da",
      format: "multiple-choice",
      conceptIds: ["humidity-effects", "high-hot-humid"],
      prompt: "Which change lowers the density altitude at an airport?",
      options: [
        { id: "cooler", text: "The temperature drops from 30 °C to 15 °C" },
        {
          id: "humid",
          text: "The humidity rises from 20 percent to 90 percent",
          feedback: "More water vapor makes the air less dense, which raises the density altitude.",
        },
        {
          id: "low-pressure",
          text: "The altimeter setting falls from 30.10 to 29.70",
          feedback: "Lower pressure raises the pressure altitude, and with it the density altitude.",
        },
      ],
      answer: "cooler",
      explanation:
        "Cooler air is denser, so dropping 15 °C lowers the density altitude by roughly 1,800 ft. Higher humidity and lower pressure both thin the air and raise it.",
      difficulty: 2,
    },
    {
      id: "pf5-p-set-2992",
      format: "true-false",
      conceptIds: ["pressure-altitude"],
      prompt: "If you set 29.92 in the altimeter's setting window, the altimeter shows the pressure altitude.",
      answer: true,
      explanation:
        "Pressure altitude is defined as the altitude shown with the standard setting of 29.92 inHg. Pilots on the ground can read it this way, then set the local altimeter setting again before flight.",
      difficulty: 1,
    },
  ],
};

export default lesson;
