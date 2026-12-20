import { ACS_PRIVATE, AWH, PHAK } from "../../references";

const lesson = {
  id: "moisture-clouds-stability",
  subjectId: "weather",
  order: 3,
  title: "Moisture, Clouds and Stability",
  summary:
    "Use the temperature and dew point to spot fog risk and estimate cloud bases, tell stable air from unstable air, and name the cloud families by height.",
  objective:
    "Use the temperature/dew point spread to judge when fog or low clouds are likely, estimate the base of cumulus clouds from the spread, tell stable from unstable air and the weather each brings, and name the low, middle and high cloud families and clouds with vertical development.",
  estimatedMinutes: 10,
  concepts: [
    {
      id: "dew-point-spread",
      label: "Dew point and the spread",
      description:
        "The dew point is the temperature air must cool to for it to become saturated. A small temperature/dew point spread means fog or low clouds are likely, and fog seldom forms when the spread is more than about 2 °C.",
    },
    {
      id: "cloud-base-estimate",
      label: "Estimating the cloud base",
      description:
        "Rising air's spread shrinks about 2.5 °C per 1,000 ft, so the spread in °C divided by 2.5, times 1,000, estimates the base of cumulus clouds in feet above the ground.",
    },
    {
      id: "atmospheric-stability",
      label: "Stable and unstable air",
      description:
        "Stable air resists vertical motion and brings layered clouds, steady precipitation, smooth air and haze. Unstable air lets rising currents grow and brings heaped clouds, showers and turbulence.",
    },
    {
      id: "cloud-families",
      label: "Cloud families",
      description:
        "Clouds are grouped by base height: low clouds below about 6,500 ft, middle clouds (alto-) to about 20,000 ft, high clouds (cirro-) above that, and clouds with vertical development such as cumulonimbus.",
    },
  ],
  references: [
    { ...AWH, section: "Chapter 6: Water Vapor (6.3 Saturation, 6.4 Relative Humidity, 6.5 Dewpoint, 6.6 Temperature-Dewpoint Spread)" },
    {
      ...AWH,
      section: "Chapter 12: Vertical Motion and Clouds (12.2 and 12.3 rising air and the Lifted Condensation Level, 12.5 Cloud Forms, 12.6 Cloud Levels)",
    },
    { ...AWH, section: "Chapter 13: Atmospheric Stability (13.2 to 13.4, 13.7 Summary)" },
    { ...AWH, section: "Chapter 18: Weather and Obstructions to Visibility (18.1.1 Fog); Appendix A: Cloud Types" },
    {
      ...PHAK,
      section:
        "Chapter 12: Weather Theory (Atmospheric Stability, Moisture and Temperature, Relative Humidity, Temperature/Dew Point Relationship, Fog, Clouds, Air Masses)",
    },
    {
      ...ACS_PRIVATE,
      section: "Area of Operation I: Preflight Preparation, Task C: Weather Information (PA.I.C.K3a, PA.I.C.K3d, PA.I.C.K3f, PA.I.C.K3j)",
    },
  ],
  steps: [
    {
      type: "concept",
      id: "dew-point",
      title: "Humidity and dew point",
      body: [
        "Air always holds some invisible **water vapor**. Warm air can hold much more water vapor than cold air. When air holds all the water vapor it can at its temperature, it is **saturated**.",
        "**Relative humidity** tells you how close the air is to saturated, as a percentage. At 100 percent, the air is full.",
        "The **dew point** is the temperature the air would have to cool to, without gaining or losing any water vapor, to become saturated. Cool the air to its dew point and the extra vapor **condenses** into tiny droplets you can see: **dew** on the grass, **fog** at the ground or **clouds** higher up. Below freezing it can form **frost** instead.",
        "Put simply, the temperature tells you how much water vapor the air could hold, and the dew point tells you how much it actually holds.",
      ],
      callouts: [
        {
          kind: "example",
          title: "A sweating cold can",
          text: "Take a cold can out of the fridge on a humid summer day and it soon gets wet on the outside. The can chills the air touching it below that air's dew point, so water vapor condenses on the can.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx3-dew-point-meaning",
        format: "multiple-choice",
        conceptIds: ["dew-point-spread"],
        prompt: "What is the dew point?",
        options: [
          { id: "cool-to", text: "The temperature the air must cool to for it to become saturated" },
          {
            id: "humidity",
            text: "The share of water vapor the air holds compared with the most it could",
            feedback: "That describes relative humidity, which is a percentage. The dew point is a temperature.",
          },
          {
            id: "freezing",
            text: "The temperature at which water freezes into ice",
            feedback: "Water freezes at 0 °C. The dew point changes with the amount of water vapor in the air.",
          },
          {
            id: "daily-high",
            text: "The highest temperature reached during the day",
            feedback: "That is the daily high. The dew point is about moisture, not about how hot the day gets.",
          },
        ],
        answer: "cool-to",
        explanation:
          "The dew point is the temperature the air would have to cool to, with no change in its water vapor, to become saturated. Cool air to its dew point and the vapor condenses into dew, fog or cloud.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "spread",
      title: "The temperature/dew point spread",
      body: [
        "The **temperature/dew point spread** is the temperature minus the dew point. Airport weather reports give both as a pair, temperature first: 18/16 means a temperature of 18 °C and a dew point of 16 °C, a spread of 2 °C.",
        "The smaller the spread, the closer the air is to saturated. A **small spread means fog or low clouds are likely**, especially as the air cools in the evening and overnight. Fog seldom forms when the spread is more than about **2 °C (4 °F)**.",
        "The spread shrinks when air **cools**, for example on a clear night, when it moves over colder ground or when it is lifted. It also shrinks when air **gains moisture**, such as from rain or from water evaporating. Watch the trend: a spread that keeps closing is a warning.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Fog by morning",
          text: "Example data, not live weather: at 9 p.m., fictional Cedar Valley (KCDV) reports 10 °C with a dew point of 8 °C, clear skies and calm wind. The spread is only 2 °C, and the temperature is expected to fall to about 8 °C before dawn. Once the temperature reaches the dew point, fog is likely by morning.",
        },
        {
          kind: "safety",
          title: "Plan for fog",
          text: "Fog and low clouds can change quickly. If your destination has a small spread and a falling temperature, expect possible fog and have another plan. For real flights, get an official briefing from Flight Service (1-800-WX-BRIEF or 1800wxbrief.com) and check aviationweather.gov.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx3-fog-risk",
        format: "scenario",
        conceptIds: ["dew-point-spread"],
        scenario:
          "Example data, not live weather: it is 10 p.m. on a clear, calm night. Three fictional airports report their temperature and dew point. Alder Field: 18 °C and 6 °C. Fairhaven: 9 °C and 8 °C. Granite City: 15 °C and 10 °C.",
        prompt: "Which airport is most likely to have fog by morning?",
        options: [
          { id: "fairhaven", text: "Fairhaven, with a spread of only 1 °C" },
          {
            id: "alder",
            text: "Alder Field, with the highest temperature",
            feedback: "Alder Field's spread is 12 °C, so the air there is far from saturated.",
          },
          {
            id: "granite",
            text: "Granite City, with the highest dew point",
            feedback: "Granite City's dew point is the highest, but its spread is 5 °C. For fog, what matters is how close the temperature is to the dew point.",
          },
          {
            id: "none",
            text: "None of them, because fog forms only in winter",
            feedback: "Fog can form in any season when the air cools to its dew point.",
          },
        ],
        answer: "fairhaven",
        explanation:
          "Fairhaven's spread is just 1 °C, and on a clear, calm night the temperature will keep falling. Once it reaches the dew point, fog is likely. The other airports have spreads of 12 °C and 5 °C.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "cloud-base",
      title: "Estimating the cloud base",
      body: [
        "When air near the ground rises, it cools about **3 °C per 1,000 ft**. Its dew point drops too, but only about **0.5 °C per 1,000 ft**. So the spread of the rising air shrinks by about **2.5 °C for every 1,000 ft** it climbs.",
        "When the spread reaches zero, the rising air is saturated and a cloud starts to form. That height is the **cloud base**. To estimate it, **divide the spread in °C by 2.5, then multiply by 1,000**. The answer is in feet **above the ground level (AGL)**.",
        "For example, with a temperature of 18 °C and a dew point of 13 °C, the spread is 5 °C. 5 ÷ 2.5 = 2, so cumulus clouds would form at about **2,000 ft AGL**. To get the base above **mean sea level (MSL)**, add the field elevation.",
      ],
      callouts: [
        {
          kind: "example",
          title: "From AGL to MSL",
          text: "Example data, not live weather: fictional Alder Field (elevation 420 ft) reports 21 °C with a dew point of 14 °C. The spread is 7 °C, and 7 ÷ 2.5 = 2.8, so the cumulus base is about 2,800 ft AGL, or about 3,220 ft MSL.",
        },
        {
          kind: "note",
          title: "Celsius or Fahrenheit?",
          text: "The Pilot's Handbook of Aeronautical Knowledge gives this rule in Fahrenheit: divide a Fahrenheit spread by 4.4 instead of 2.5. Both work, but never mix them. Aviation weather reports give temperatures in Celsius, so this course uses the Celsius version.",
        },
        {
          kind: "simplified",
          text: "This estimate works for puffy cumulus clouds made by air rising from the surface. It does not predict layered clouds brought in by weather systems. When a weather report gives the actual cloud base, use that.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx3-cloud-base-granite",
        format: "numeric",
        conceptIds: ["cloud-base-estimate"],
        prompt:
          "Example data, not live weather: on a sunny afternoon, fictional Granite City reports a temperature of 24 °C and a dew point of 14 °C. Estimate the base of the cumulus clouds above sea level. Enter feet MSL.",
        given: [
          { label: "Temperature", value: "24 °C" },
          { label: "Dew point", value: "14 °C" },
          { label: "Field elevation", value: "800 ft" },
          { label: "Rule of thumb", value: "Spread in °C ÷ 2.5 × 1,000 = base in ft AGL" },
        ],
        answer: 4800,
        tolerance: 200,
        unit: "ft MSL",
        explanation:
          "The spread is 24 minus 14 = 10 °C. 10 ÷ 2.5 = 4, so the base is about 4,000 ft AGL. Add the field elevation: 4,000 + 800 = about 4,800 ft MSL.",
        difficulty: 3,
      },
    },
    {
      type: "concept",
      id: "stability",
      title: "Stable and unstable air",
      body: [
        "**Atmospheric stability** is how much the air resists moving up and down. Picture a bubble of air, called a **parcel**, given a push upward. As it rises, it expands and cools.",
        "If the lifted parcel ends up **colder** than the air around it, it is heavier and sinks back down. That air is **stable**. If the parcel ends up **warmer** than the air around it, it is lighter and keeps rising on its own. That air is **unstable**, and small pushes grow into strong up and down currents.",
        "Heating air from below makes it less stable, so sunny afternoons over land often turn unstable. Cooling air from below makes it more stable, as on clear nights or when air moves over colder ground. A temperature inversion is very stable. Warm, moist air is the most unstable, and cool, dry air is very stable.",
        "Stable air brings **layered (stratiform) clouds**, **steady precipitation**, **smooth air** and often **poor visibility** in haze, smoke or fog. Unstable air brings **heaped (cumuliform) clouds**, **showers**, **turbulence** and usually **good visibility** outside the showers. With enough moisture and a push upward, unstable air can build **thunderstorms**.",
      ],
      callouts: [
        {
          kind: "example",
          title: "One field, two skies",
          text: "Example data, not live weather: at fictional Eagle Lake, a summer morning starts calm and smooth under haze. By mid-afternoon the sun has heated the ground, puffy cumulus clouds are building, and the air is bumpy. Heating from below made the air less stable.",
        },
        {
          kind: "simplified",
          text: "Meteorologists use more exact stability types, such as conditional instability, where air turns unstable only after it has been lifted high enough. Stable and unstable are enough for now.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx3-unstable-weather",
        format: "multiple-choice",
        conceptIds: ["atmospheric-stability"],
        prompt: "Which set of weather usually comes with unstable air?",
        options: [
          { id: "unstable", text: "Puffy cumulus clouds, showers, bumpy air and good visibility" },
          {
            id: "stable",
            text: "Flat layered clouds, steady drizzle, smooth air and haze",
            feedback: "That is typical of stable air, which resists rising and sinking.",
          },
          {
            id: "fog",
            text: "Fog and low stratus that last all morning, with calm winds",
            feedback: "Fog and stratus come with stable air, often after a cool, clear night.",
          },
          {
            id: "clear",
            text: "No clouds at all and no turbulence at any altitude",
            feedback: "Unstable air has strong rising currents, which mean bumps and, with enough moisture, heaped clouds.",
          },
        ],
        answer: "unstable",
        explanation:
          "Unstable air lets rising currents grow, so it brings heaped (cumuliform) clouds, showers and turbulence, with good visibility outside the showers. Stable air brings layered clouds, steady precipitation, smooth air and haze or fog.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "cloud-families",
      title: "The cloud families",
      body: [
        "Clouds are sorted into **families** by the height of their base. Their names come from a few Latin words: **cirrus** means wispy, like a curl of hair, **stratus** means a layer, **cumulus** means a heap, **nimbus** means rain, and **alto** means middle.",
        "**Low clouds** have bases from the surface up to about **6,500 ft** above the ground: **stratus**, a flat gray layer, and **stratocumulus**, a lumpy gray layer. Fog is really a cloud touching the ground. Low clouds make low ceilings and poor visibility, and they can make VFR flight impossible.",
        "**Middle clouds**, from about 6,500 to **20,000 ft**, carry the prefix alto-: **altostratus**, a gray sheet that makes the Sun look as if it is behind frosted glass, and **altocumulus**, patches of rounded puffs. **High clouds**, above about 20,000 ft, are thin and made of ice crystals: **cirrus**, wispy white streaks, and **cirrostratus**, a thin veil that can make a halo around the Sun.",
        "**Clouds with vertical development** grow upward from low bases. **Cumulus** clouds are puffy heaps with flat bases, made by rising air. In unstable air they can tower higher and become a **cumulonimbus**, the thunderstorm cloud, whose top can spread into an anvil. A cumulonimbus can hold lightning, hail, severe turbulence and wind shear, and it is the most dangerous cloud for pilots.",
      ],
      visual: {
        name: "cloud-types",
        props: { showLabels: true, showHeights: true },
        alt: "The cloud families on one picture: cirrus and cirrostratus high up, altocumulus and altostratus in the middle, stratus and stratocumulus low down, and cumulus growing into a towering cumulonimbus with an anvil top, beside a height scale.",
      },
      callouts: [
        {
          kind: "example",
          title: "Reading a changing sky",
          text: "Example sky, not a forecast: in the morning you see wispy cirrus, by noon a thin veil of cirrostratus with a halo around the Sun, and by afternoon a gray sheet of altostratus that dims the Sun. The clouds are thickening and their bases are lowering, a sign that wetter weather may be coming.",
        },
        {
          kind: "simplified",
          text: "The heights are rough values for the middle latitudes, measured above the ground, and the families overlap. The Aviation Weather Handbook counts cumulus and cumulonimbus as low clouds that grow very tall, while the Pilot's Handbook of Aeronautical Knowledge gives them their own family, as this lesson does.",
        },
        {
          kind: "safety",
          title: "Keep clear of cumulonimbus",
          text: "Stay well away from cumulonimbus clouds. Hail and severe turbulence can reach miles outside the cloud itself.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx3-identify-cumulonimbus",
        format: "identify",
        conceptIds: ["cloud-families", "atmospheric-stability"],
        prompt:
          "The cloud names on this picture are hidden. Select the cloud that brings thunderstorms, with lightning, hail and severe turbulence.",
        visual: {
          name: "cloud-types",
          props: { showLabels: false, showHeights: true },
          alt: "The cloud families on one picture with the names hidden, beside a height scale. Each cloud can be selected.",
        },
        answer: "cumulonimbus",
        explanation:
          "The cumulonimbus is the towering thunderstorm cloud, often with a flat, spreading anvil top. It grows in very unstable, moist air and holds nearly every hazard pilots face.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "wx3-match-cloud-words",
        format: "match",
        conceptIds: ["cloud-families"],
        prompt: "Match each word used in cloud names with its meaning.",
        pairs: [
          { id: "cirrus", term: "Cirrus", definition: "Wispy and hairlike, high in the sky" },
          { id: "stratus", term: "Stratus", definition: "Spread out in a flat layer" },
          { id: "cumulus", term: "Cumulus", definition: "Piled up in a heap" },
          { id: "nimbus", term: "Nimbus", definition: "Bringing rain" },
          { id: "alto", term: "Alto", definition: "Found at middle heights" },
        ],
        explanation:
          "Put the words together to name clouds: altostratus is a middle-level layer, cumulonimbus is a heaped rain cloud, and cirrostratus is a thin, high layer.",
        difficulty: 2,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "wx3-p-saturated-tf",
      format: "true-false",
      conceptIds: ["dew-point-spread"],
      prompt: "When the temperature and the dew point are equal, the air is saturated and its relative humidity is 100 percent.",
      answer: true,
      explanation:
        "True. A spread of zero means the air holds all the water vapor it can at that temperature. Any more cooling makes the vapor condense into dew, fog or cloud.",
      difficulty: 1,
    },
    {
      id: "wx3-p-cloud-base-units",
      format: "multiple-choice",
      conceptIds: ["cloud-base-estimate"],
      prompt:
        "Example data, not live weather: an airport reports a temperature of 20 °C and a dew point of 15 °C. Using the Celsius rule of thumb, about how high is the base of any cumulus clouds?",
      options: [
        { id: "2000", text: "About 2,000 ft above the ground" },
        {
          id: "5000",
          text: "About 5,000 ft above the ground",
          feedback: "That multiplies the spread by 1,000 without dividing by 2.5 first.",
        },
        {
          id: "1100",
          text: "About 1,100 ft above the ground",
          feedback: "That divides a Celsius spread by 4.4, the Fahrenheit number. Use 2.5 with Celsius.",
        },
        {
          id: "12500",
          text: "About 12,500 ft above the ground",
          feedback: "That multiplies the spread by 2.5 instead of dividing by it.",
        },
      ],
      answer: "2000",
      explanation: "The spread is 20 minus 15 = 5 °C. 5 ÷ 2.5 = 2, and 2 × 1,000 = about 2,000 ft AGL.",
      difficulty: 2,
    },
    {
      id: "wx3-p-two-skies",
      format: "scenario",
      conceptIds: ["atmospheric-stability", "cloud-families"],
      scenario:
        "Example data, not live weather: on Monday morning at fictional Eagle Lake, Kai sees a flat gray cloud layer, haze and light drizzle, and the air is smooth. On Tuesday afternoon he sees puffy clouds growing taller, quick showers and a bumpy ride.",
      prompt: "What kind of air did Kai have on each day?",
      options: [
        { id: "stable-unstable", text: "Stable air on Monday, unstable air on Tuesday" },
        {
          id: "unstable-stable",
          text: "Unstable air on Monday, stable air on Tuesday",
          feedback: "Flat layers, drizzle, haze and smooth air are signs of stable air. Growing puffy clouds, showers and bumps are signs of unstable air.",
        },
        {
          id: "both-stable",
          text: "Stable air on both days",
          feedback: "Clouds that keep growing taller and a bumpy ride show that rising currents were growing on Tuesday, a sign of unstable air.",
        },
        {
          id: "both-unstable",
          text: "Unstable air on both days",
          feedback: "Smooth air under a flat layer, with drizzle and haze, is typical of stable air, as on Monday.",
        },
      ],
      answer: "stable-unstable",
      explanation:
        "Stable air resists vertical motion, so Monday had a layered stratus-type cloud, drizzle, haze and smooth air. Unstable air lets rising currents grow, so Tuesday had heaped cumulus clouds, showers and turbulence.",
      difficulty: 2,
    },
    {
      id: "wx3-p-identify-cirrus",
      format: "identify",
      conceptIds: ["cloud-families"],
      prompt: "The cloud names on this picture are hidden. Select the high, wispy cloud made of ice crystals.",
      visual: {
        name: "cloud-types",
        props: { showLabels: false, showHeights: true },
        alt: "The cloud families on one picture with the names hidden, beside a height scale. Each cloud can be selected.",
      },
      answer: "cirrus",
      explanation:
        "Cirrus clouds are thin, white, hairlike streaks high in the sky, usually above about 20,000 ft. They are made almost entirely of ice crystals.",
      difficulty: 1,
    },
    {
      id: "wx3-p-order-heights",
      format: "order",
      conceptIds: ["cloud-families"],
      prompt: "Put these in order by the usual height of their base, lowest first.",
      items: [
        { id: "fog", text: "Fog" },
        { id: "stratus", text: "Stratus" },
        { id: "altocumulus", text: "Altocumulus" },
        { id: "cirrus", text: "Cirrus" },
      ],
      explanation:
        "Fog sits on the ground, and stratus bases are often just a few hundred feet up. Altocumulus is a middle cloud, from about 6,500 to 20,000 ft, and cirrus is a high cloud above about 20,000 ft.",
      difficulty: 2,
    },
    {
      id: "wx3-p-parcel",
      format: "multiple-choice",
      conceptIds: ["atmospheric-stability"],
      prompt:
        "On a hot afternoon, a bubble of air rises 2,000 ft from a sunny parking lot and cools by 6 °C. At that height, the surrounding air is 8 °C colder than the air near the ground. What happens to the bubble next?",
      options: [
        { id: "rises", text: "It is warmer than the air around it, so it keeps rising: the air is unstable" },
        {
          id: "sinks",
          text: "It is colder than the air around it, so it sinks back: the air is stable",
          feedback: "The bubble cooled only 6 °C, while the surrounding air is 8 °C colder than ground air. The bubble is 2 °C warmer than its surroundings, so it is lighter.",
        },
        {
          id: "stops",
          text: "It is the same temperature as the air around it, so it stops",
          feedback: "The temperatures differ by 2 °C. Only a bubble that matches its surroundings would stay put.",
        },
        {
          id: "rains",
          text: "It must rain at once, because rising air always makes rain",
          feedback: "Rising air makes a cloud only once it cools to its dew point, and rain takes much more. The question is whether the bubble keeps rising.",
        },
      ],
      answer: "rises",
      explanation:
        "The bubble is now 6 °C cooler than ground air, but its surroundings are 8 °C cooler, so it is 2 °C warmer and lighter than the air around it. It keeps rising on its own, which is what unstable air means.",
      difficulty: 3,
    },
  ],
};

export default lesson;
