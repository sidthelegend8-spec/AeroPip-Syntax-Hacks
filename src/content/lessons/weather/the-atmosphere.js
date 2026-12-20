import { ACS_PRIVATE, AWH, PHAK } from "../../references";

const lesson = {
  id: "the-atmosphere",
  subjectId: "weather",
  order: 1,
  title: "The Atmosphere",
  summary:
    "Find out what air is made of, how the atmosphere is stacked in layers, and how temperature and pressure drop as you climb.",
  objective:
    "Describe what air is made of and the layers of the atmosphere, state the standard atmosphere at sea level (15 °C and 29.92 inHg, or 1013.2 hPa), and estimate how temperature and pressure fall with height using about 2 °C and about 1 inHg per 1,000 ft.",
  estimatedMinutes: 9,
  concepts: [
    {
      id: "atmosphere-composition",
      label: "What air is made of",
      description:
        "Dry air is about 78 percent nitrogen and 21 percent oxygen, with about 1 percent argon, carbon dioxide and other gases. Water vapor varies from almost none to about 4 percent, and it drives the weather.",
    },
    {
      id: "atmosphere-layers",
      label: "Layers of the atmosphere",
      description:
        "The atmosphere is divided into layers by how temperature changes with height. Almost all weather happens in the lowest layer, the troposphere, which is capped by the tropopause.",
    },
    {
      id: "standard-atmosphere",
      label: "The standard atmosphere",
      description:
        "An agreed average atmosphere used to calibrate altimeters and performance charts: 15 °C and 29.92 inHg (1013.2 hPa) at sea level, with pressure falling about 1 inHg per 1,000 ft in the lower atmosphere.",
    },
    {
      id: "temperature-lapse-rate",
      label: "Temperature and height",
      description:
        "In the standard atmosphere, temperature falls about 2 °C per 1,000 ft through the troposphere. Real air often differs, and in an inversion the temperature rises with height.",
    },
  ],
  references: [
    { ...AWH, section: "Chapter 4: The Earth's Atmosphere (4.2 Composition, 4.3 Vertical Structure, 4.4 The Standard Atmosphere)" },
    { ...AWH, section: "Chapter 5: Heat and Temperature (5.8 Temperature Variations with Altitude, 5.8.3 Temperature Inversion)" },
    { ...AWH, section: "Chapter 8: Atmospheric Pressure and Altimetry (8.2 Atmospheric Pressure, 8.4 Altimetry)" },
    {
      ...PHAK,
      section: "Chapter 12: Weather Theory (Atmosphere, Composition of the Atmosphere, Atmospheric Pressure, Altitude and Atmospheric Pressure)",
    },
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task C: Weather Information (PA.I.C.K3a, PA.I.C.K3c)" },
  ],
  steps: [
    {
      type: "concept",
      id: "what-air-is",
      title: "What is air made of?",
      body: [
        "The **atmosphere** is the blanket of air that wraps around the Earth, held in place by gravity. **Air** is not one gas. It is a mix of gases.",
        "In dry air, about **78 percent** is **nitrogen** and about **21 percent** is **oxygen**, the gas you need to breathe. The last **1 percent** is mostly **argon**, plus a little **carbon dioxide** and tiny traces of other gases.",
        "Real air also holds **water vapor**, which is water in the form of an invisible gas. The amount changes from almost none in cold, dry air to about **4 percent** in warm, humid air. It is a small share, but water vapor is the raw material for clouds, fog, rain and snow, so it is behind most of the weather pilots care about.",
        "Air also has weight. The weight of all the air above you pressing down is called **air pressure**, and you will meet it again and again in this course.",
      ],
      callouts: [
        {
          kind: "example",
          title: "A hundred balloons of air",
          text: "Imagine sorting the gases from 100 balloons of dry air into separate balloons. About 78 would hold nitrogen, about 21 would hold oxygen, and the last one would hold everything else put together.",
        },
        {
          kind: "simplified",
          text: "These percentages are rounded and describe dry air. When the air holds water vapor, the vapor takes up some of the space and the other gases make up a little less.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx1-main-gas",
        format: "multiple-choice",
        conceptIds: ["atmosphere-composition"],
        prompt: "Which gas makes up the largest share of the air around you?",
        options: [
          { id: "nitrogen", text: "Nitrogen" },
          {
            id: "oxygen",
            text: "Oxygen",
            feedback: "Oxygen is the gas you breathe, but it is only about 21 percent of dry air. Nitrogen is about 78 percent.",
          },
          {
            id: "carbon-dioxide",
            text: "Carbon dioxide",
            feedback: "Carbon dioxide is only a tiny trace, far less than 1 percent of the air.",
          },
          {
            id: "water-vapor",
            text: "Water vapor",
            feedback: "Water vapor ranges from almost none to about 4 percent. It matters a lot for weather, but it is never the biggest share.",
          },
        ],
        answer: "nitrogen",
        explanation:
          "Dry air is about 78 percent nitrogen, 21 percent oxygen and 1 percent other gases, mostly argon. Water vapor comes on top of that, from almost none up to about 4 percent.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "layers",
      title: "The layers of the atmosphere",
      body: [
        "Scientists split the atmosphere into **layers**, mainly by how the temperature changes as you go up. From the ground up they are the **troposphere**, **stratosphere**, **mesosphere**, **thermosphere** and **exosphere**. The air gets thinner the higher you go.",
        "The **troposphere** is the layer we live and fly in. It reaches up about **36,000 ft** on average. It is deeper over the equator and in summer, and shallower over the poles and in winter. Temperature usually falls as you climb through it, and **almost all weather** happens here.",
        "The top of the troposphere is a boundary called the **tropopause**. It works like a lid that keeps most of the moisture and weather below it. Above it, in the **stratosphere**, the temperature stops falling and then rises with height, because ozone and oxygen there soak up ultraviolet light from the Sun. The stratosphere is calm, with little weather, which is one reason airliners often cruise in its lower part.",
      ],
      callouts: [
        {
          kind: "note",
          title: "Where trainers fly",
          text: "A training airplane spends its whole life in the lower part of the troposphere, right in the middle of the weather. That is why this course matters so much.",
        },
        {
          kind: "simplified",
          title: "Four or five layers?",
          text: "The FAA's Aviation Weather Handbook lists five layers, ending with the exosphere at the edge of space. Some books, such as the Pilot's Handbook of Aeronautical Knowledge, describe only the first four. The heights given here are averages.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx1-order-layers",
        format: "order",
        conceptIds: ["atmosphere-layers"],
        prompt: "Put the layers of the atmosphere in order, starting at the ground and going up.",
        items: [
          { id: "troposphere", text: "Troposphere" },
          { id: "stratosphere", text: "Stratosphere" },
          { id: "mesosphere", text: "Mesosphere" },
          { id: "thermosphere", text: "Thermosphere" },
          { id: "exosphere", text: "Exosphere" },
        ],
        explanation:
          "From the ground up: troposphere, stratosphere, mesosphere, thermosphere and exosphere. Small airplanes stay in the troposphere, where almost all the weather is.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "standard-atmosphere",
      title: "The standard atmosphere",
      body: [
        "Real weather changes every hour, so engineers and pilots need a fixed yardstick to compare it with. That yardstick is the **standard atmosphere**: an agreed, average picture of how temperature, pressure and density change with height.",
        "At sea level, the standard atmosphere has a temperature of **15 °C (59 °F)** and a pressure of **29.92 inches of mercury (inHg)**. That is the same as **1013.2 hectopascals (hPa)**. Pilots in the United States set altimeters in inches of mercury. Weather charts use hectopascals, also called **millibars**.",
        "Altimeters are built to read correctly in the standard atmosphere, and airplane performance charts are based on it too. Real days are almost never exactly standard, so pilots learn to allow for the difference.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Warmer than standard",
          text: "Example data, not live weather: on a summer afternoon, a fictional airport right at sea level reports 30 °C. That is 15 degrees warmer than the standard 15 °C for sea level.",
        },
        {
          kind: "note",
          title: "Why inches of mercury?",
          text: "Old barometers measured pressure by how far the air pushed a column of mercury up a glass tube. At standard sea level pressure, the column stands 29.92 inches tall. The unit stuck.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx1-standard-sea-level",
        format: "multiple-choice",
        conceptIds: ["standard-atmosphere"],
        prompt: "In the standard atmosphere, what are the temperature and pressure at sea level?",
        options: [
          { id: "standard", text: "15 °C and 29.92 inHg" },
          {
            id: "freezing",
            text: "0 °C and 29.92 inHg",
            feedback: "0 °C is the freezing point of water. The standard sea level temperature is 15 °C.",
          },
          {
            id: "high-pressure",
            text: "15 °C and 30.92 inHg",
            feedback: "The standard sea level pressure is 29.92 inHg, the same as 1013.2 hPa.",
          },
          {
            id: "fahrenheit",
            text: "59 °C and 1013.2 hPa",
            feedback: "59 is the standard temperature in degrees Fahrenheit (59 °F), not Celsius. The pressure part is right.",
          },
        ],
        answer: "standard",
        explanation:
          "The standard atmosphere has 15 °C (59 °F) and 29.92 inHg (1013.2 hPa) at sea level. Altimeters and performance charts are built around these values.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "temperature-with-height",
      title: "Temperature falls as you climb",
      body: [
        "In the troposphere, the air usually gets colder as you go up. The rate at which temperature drops with height is called the **lapse rate**.",
        "The **standard lapse rate** is about **2 °C per 1,000 ft**. Starting from 15 °C at sea level, a standard day is about 5 °C at 5,000 ft and about -5 °C at 10,000 ft. The cooling goes on up to the tropopause, which in the standard atmosphere is about 36,000 ft up and about -56.5 °C.",
        "The real atmosphere rarely follows the standard rate exactly. Sometimes the temperature stays the same through a layer, and sometimes it even **rises with height**. A layer where the air gets warmer as you climb is called a **temperature inversion**. Inversions often form near the ground on clear nights with light wind, when the ground cools quickly and chills the air touching it.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Estimating the temperature aloft",
          text: "On a standard day it is 15 °C at sea level. How cold is it at 3,000 ft? Three thousand feet at about 2 °C per 1,000 ft is about 6 °C of cooling, so it is about 15 minus 6 = 9 °C.",
        },
        {
          kind: "simplified",
          text: "The exact standard lapse rate is 6.5 °C per 1,000 meters, which is just under 2 °C per 1,000 ft. Rounding to 2 is close enough for estimates.",
        },
        {
          kind: "safety",
          title: "An estimate, not a forecast",
          text: "Use the 2 °C rule only for rough estimates. For a real flight, get the forecast temperatures aloft from an official briefing, such as Flight Service (1-800-WX-BRIEF or 1800wxbrief.com), and from aviationweather.gov.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx1-temp-at-6000",
        format: "numeric",
        conceptIds: ["temperature-lapse-rate", "standard-atmosphere"],
        prompt:
          "On a day that matches the standard atmosphere, what is the temperature at 6,000 ft? Use the standard lapse rate and enter degrees Celsius.",
        given: [
          { label: "Sea level temperature", value: "15 °C" },
          { label: "Standard lapse rate", value: "About 2 °C per 1,000 ft" },
          { label: "Altitude", value: "6,000 ft" },
        ],
        answer: 3,
        tolerance: 1,
        unit: "°C",
        explanation:
          "Climbing 6,000 ft cools the air by about 6 × 2 = 12 °C. Starting from 15 °C, that leaves about 15 minus 12 = 3 °C.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "wx1-inversion-scenario",
        format: "scenario",
        conceptIds: ["temperature-lapse-rate"],
        scenario:
          "Example data, not live weather: on a clear, calm winter morning, Priya takes off from fictional Cedar Valley. The thermometer on the ground read 2 °C. As she climbs to 1,500 ft above the field, her outside air temperature gauge rises to 6 °C.",
        prompt: "What best explains the warmer air above the field?",
        options: [
          { id: "inversion", text: "A temperature inversion, a layer where the air gets warmer with height" },
          {
            id: "broken",
            text: "Her gauge must be broken, because air always cools 2 °C per 1,000 ft",
            feedback: "2 °C per 1,000 ft is only the standard average. Real air often differs, and it can even warm with height.",
          },
          {
            id: "stratosphere",
            text: "She has climbed into the stratosphere, where the air warms with height",
            feedback: "The stratosphere starts at the tropopause, around 36,000 ft on average. At 1,500 ft she is low in the troposphere.",
          },
          {
            id: "cold-rises",
            text: "Cold air always rises above warm air on calm winter mornings",
            feedback: "Cold air is denser than warm air, so it sinks. Here, cold air is trapped near the ground under warmer air.",
          },
        ],
        answer: "inversion",
        explanation:
          "After a clear night with light wind, the ground cools quickly and chills the air touching it, while the air a few hundred feet up stays warmer. That makes a temperature inversion near the surface, where temperature rises with height.",
        difficulty: 3,
      },
    },
    {
      type: "concept",
      id: "pressure-with-height",
      title: "Pressure falls as you climb",
      body: [
        "Air pressure is the weight of the air above you pressing down. Climb higher and there is less air above you, so the pressure drops.",
        "In the lower atmosphere, pressure falls about **1 inHg for every 1,000 ft** you climb. Higher up, where the air is thinner, it falls more slowly. By about **18,000 ft**, the pressure is roughly **half** of what it is at sea level.",
        "This steady drop is what lets an **altimeter** work. An altimeter is really a **barometer**, an instrument that measures air pressure, with a scale marked in feet instead of pressure units. It turns the pressure it senses into an altitude using the standard atmosphere.",
        "Because real days are rarely standard, pilots adjust the altimeter for the day's pressure. The next lesson shows how.",
      ],
      visual: {
        name: "altimeter",
        props: { feet: 5000, setting: 29.92 },
        alt: "Three-pointer altimeter reading 5,000 feet, with 29.92 set in the Kollsman window.",
      },
      callouts: [
        {
          kind: "example",
          title: "Pressure at Alder Field",
          text: "On a standard day, the pressure at sea level is 29.92 inHg. Fictional Alder Field sits at 420 ft, so a barometer there would read about 0.42 inHg less, roughly 29.5 inHg.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx1-pressure-half-tf",
        format: "true-false",
        conceptIds: ["standard-atmosphere"],
        prompt: "The air pressure at about 18,000 ft is roughly half of the air pressure at sea level.",
        answer: true,
        explanation:
          "True. Pressure falls about 1 inHg per 1,000 ft low down, and the drop slows as the air thins. By about 18,000 ft, the pressure is roughly half its sea level value.",
        difficulty: 2,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "wx1-p-water-vapor-tf",
      format: "true-false",
      conceptIds: ["atmosphere-composition"],
      prompt: "Air always holds the same amount of water vapor, wherever you are.",
      answer: false,
      explanation:
        "False. Water vapor ranges from almost none in cold, dry air to about 4 percent in warm, humid air. Those changes are a big reason the weather changes.",
      difficulty: 1,
    },
    {
      id: "wx1-p-weather-layer",
      format: "multiple-choice",
      conceptIds: ["atmosphere-layers"],
      prompt: "In which layer of the atmosphere does almost all weather happen?",
      options: [
        { id: "troposphere", text: "Troposphere" },
        {
          id: "stratosphere",
          text: "Stratosphere",
          feedback: "The stratosphere sits above the tropopause. It is calm and has very little weather.",
        },
        {
          id: "mesosphere",
          text: "Mesosphere",
          feedback: "The mesosphere starts about 30 miles up, far above any clouds pilots deal with.",
        },
        {
          id: "thermosphere",
          text: "Thermosphere",
          feedback: "The thermosphere is extremely thin air high above the mesosphere, with no weather for pilots.",
        },
      ],
      answer: "troposphere",
      explanation:
        "Almost all clouds, storms and other weather form in the troposphere, the lowest layer. The tropopause on top works like a lid that holds most of the moisture below it.",
      difficulty: 1,
    },
    {
      id: "wx1-p-match-terms",
      format: "match",
      conceptIds: ["atmosphere-composition", "atmosphere-layers", "standard-atmosphere", "temperature-lapse-rate"],
      prompt: "Match each term with its meaning.",
      pairs: [
        { id: "nitrogen", term: "Nitrogen", definition: "About 78 percent of dry air" },
        { id: "troposphere", term: "Troposphere", definition: "The lowest layer, where almost all weather happens" },
        { id: "tropopause", term: "Tropopause", definition: "The boundary at the top of the lowest layer" },
        { id: "standard", term: "Standard atmosphere", definition: "An agreed average used to calibrate altimeters" },
        { id: "inversion", term: "Temperature inversion", definition: "A layer where the air warms as you climb" },
      ],
      explanation:
        "Nitrogen is most of the air. The troposphere holds the weather and is capped by the tropopause. The standard atmosphere is the agreed yardstick, and an inversion is a layer that breaks the usual rule of cooling with height.",
      difficulty: 2,
    },
    {
      id: "wx1-p-granite-pressure",
      format: "numeric",
      conceptIds: ["standard-atmosphere"],
      prompt:
        "On a day that matches the standard atmosphere, about what would a barometer read at fictional Granite City, elevation 800 ft? Use the rule of thumb and enter inches of mercury.",
      given: [
        { label: "Sea level pressure", value: "29.92 inHg" },
        { label: "Rule of thumb", value: "About 1 inHg less per 1,000 ft" },
        { label: "Field elevation", value: "800 ft" },
      ],
      answer: 29.12,
      tolerance: 0.1,
      unit: "inHg",
      explanation:
        "800 ft is 0.8 of 1,000 ft, so the pressure is about 0.8 inHg lower than at sea level: 29.92 minus 0.8 = 29.12 inHg.",
      difficulty: 2,
    },
    {
      id: "wx1-p-cruise-temp-scenario",
      format: "scenario",
      conceptIds: ["temperature-lapse-rate"],
      scenario:
        "Example data, not live weather: fictional Alder Field, elevation 420 ft, reports 21 °C. Jordan plans to cruise at 4,500 ft MSL, about 4,000 ft above the field.",
      prompt: "If the air cools at the standard lapse rate, about what temperature should Jordan expect at cruise?",
      options: [
        { id: "thirteen", text: "About 13 °C" },
        {
          id: "nineteen",
          text: "About 19 °C",
          feedback: "That is only 2 °C of cooling, as if Jordan climbed just 1,000 ft. 4,000 ft at about 2 °C per 1,000 ft is about 8 °C.",
        },
        {
          id: "five",
          text: "About 5 °C",
          feedback: "That uses 4 °C per 1,000 ft, double the standard rate of about 2 °C per 1,000 ft.",
        },
        {
          id: "same",
          text: "Still 21 °C",
          feedback: "In the troposphere the air usually cools as you climb, by about 2 °C per 1,000 ft on a standard day.",
        },
      ],
      answer: "thirteen",
      explanation:
        "Jordan climbs about 4,000 ft above the field. At about 2 °C per 1,000 ft that is about 8 °C of cooling, so 21 minus 8 = about 13 °C. Real air may differ, so for a real flight use the forecast temperatures aloft from an official briefing.",
      difficulty: 3,
    },
    {
      id: "wx1-p-deepest-troposphere",
      format: "multiple-choice",
      conceptIds: ["atmosphere-layers"],
      prompt: "The troposphere is not the same depth everywhere. Where is it deepest?",
      options: [
        { id: "equator", text: "Over the equator" },
        {
          id: "poles",
          text: "Over the North and South Poles",
          feedback: "The troposphere is shallowest over the poles, only about 6 km (about 20,000 ft) deep.",
        },
        {
          id: "same",
          text: "It is 36,000 ft deep everywhere",
          feedback: "36,000 ft is only an average. The depth changes with latitude and with the season.",
        },
        {
          id: "winter",
          text: "Over land in the middle of winter",
          feedback: "The troposphere is shallower in winter than in summer, so winter is when it is thinnest.",
        },
      ],
      answer: "equator",
      explanation:
        "The troposphere is deepest over the warm equator, about 18 to 20 km (11 to 12 miles), and shallowest over the cold poles, about 6 km. It is also deeper in summer than in winter.",
      difficulty: 2,
    },
  ],
};

export default lesson;
