import { ACS_PRIVATE, AWH, PHAK } from "../../references";

const lesson = {
  id: "air-masses-and-fronts",
  subjectId: "weather",
  order: 4,
  title: "Air Masses and Fronts",
  summary:
    "Learn how air masses get their weather from where they form, and what to expect as cold, warm, stationary and occluded fronts move through.",
  objective:
    "Describe air masses and how their source region shapes them, and predict the clouds, precipitation, wind shift, pressure change and visibility that come with cold, warm, stationary and occluded fronts.",
  estimatedMinutes: 9,
  concepts: [
    {
      id: "air-masses",
      label: "Air masses",
      description:
        "An air mass is a very large body of air with fairly even temperature and moisture. Its source region makes it continental (dry) or maritime (moist), and arctic, polar or tropical.",
    },
    {
      id: "cold-fronts",
      label: "Cold fronts",
      description:
        "At a cold front, cold air pushes under warm air along a steep slope, bringing a narrow band of showers or thunderstorms, gusty winds, a sharp wind shift and clearing behind.",
    },
    {
      id: "warm-fronts",
      label: "Warm fronts",
      description:
        "At a warm front, warm air slides up over cold air along a gentle slope, bringing widespread layered clouds, steady precipitation, low ceilings and poor visibility well ahead of the front.",
    },
    {
      id: "stationary-occluded-fronts",
      label: "Stationary and occluded fronts",
      description:
        "A stationary front stays in place and can bring days of mixed weather. An occluded front forms when a cold front catches a warm front, bringing warm front weather followed by cold front weather.",
    },
  ],
  references: [
    { ...AWH, section: "Chapter 11: Air Masses, Fronts, and the Wave Cyclone Model (11.2 Air Masses, 11.3 Fronts)" },
    { ...AWH, section: "Chapter 10, 10.5: Surface Wind; Chapter 25, 25.2.3: Surface Analysis Chart" },
    { ...PHAK, section: "Chapter 12: Weather Theory (Air Masses, Fronts, Wind Shifts)" },
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task C: Weather Information (PA.I.C.K3e)" },
  ],
  steps: [
    {
      type: "concept",
      id: "what-is-an-air-mass",
      title: "Air masses",
      body: [
        "An **air mass** is a very large body of air with fairly even temperature and moisture all the way across. It gets those properties from its **source region**, the place where it sat still for days, such as a frozen arctic plain, a hot desert or a warm tropical ocean.",
        "Air masses have short names. The small letter tells you the moisture: **continental (c)** air formed over land and is dry, and **maritime (m)** air formed over water and is moist. The capital letter tells you the temperature: **arctic (A)** is extremely cold, **polar (P)** is cool to cold, and **tropical (T)** is warm to hot.",
        "So **cP** is cold and dry, **mP** is cool and moist, **cT** is hot and dry, and **mT** is warm and moist.",
        "An air mass changes as it moves. Air passing over a **warmer** surface is heated from below and becomes **unstable**, meaning air that starts rising keeps rising. That builds cumulus clouds, showers and bumpy air, but visibility is usually good. Air passing over a **colder** surface becomes **stable**, meaning it resists rising. That brings flat stratus clouds, fog, drizzle and hazy, poor visibility.",
      ],
      callouts: [
        {
          kind: "example",
          title: "A lake changes the air",
          text: "In winter, a cold, dry cP air mass flows over the fictional training area. When it crosses the unfrozen lake at Eagle Lake, the warmer water heats and moistens it from below. Lines of cumulus clouds and snow showers can form on the downwind shore.",
        },
        {
          kind: "simplified",
          text: "This course uses the five common air masses: cA, cP, cT, mP and mT. Maritime arctic air almost never forms, so it is left out.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx4-match-air-masses",
        format: "match",
        conceptIds: ["air-masses"],
        prompt: "Match each air mass with the weather it usually carries.",
        pairs: [
          { id: "cp", term: "cP", definition: "Cold and dry, formed over land at high latitudes" },
          { id: "mt", term: "mT", definition: "Warm and moist, formed over tropical water" },
          { id: "ct", term: "cT", definition: "Hot and dry, formed over desert land" },
          { id: "mp", term: "mP", definition: "Cool and moist, formed over the ocean at high latitudes" },
        ],
        explanation:
          "The small letter is moisture: c (continental) is dry and m (maritime) is moist. The capital letter is temperature: P (polar) is cool to cold and T (tropical) is warm to hot.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "fronts-and-weather-maps",
      title: "Fronts and the weather map",
      body: [
        "A **front** is the boundary between two air masses. Most weather happens along fronts. Fronts are named for the air that is moving in: a **cold front** brings colder air, and a **warm front** brings warmer air.",
        "At the surface, a front shows itself in three ways: the **temperature** changes, the **wind shifts** direction, and the **pressure** falls as the front approaches and rises after it passes. The boundary also leans up over the colder, denser air, so frontal weather can reach far from the line on the map.",
        "A **surface analysis chart** is a weather map of pressure and fronts. **Isobars** are lines joining places with the same pressure, and closely spaced isobars mean strong wind. **H** marks high pressure and **L** marks low pressure. In the Northern Hemisphere, surface wind spirals **clockwise and outward** around a high and **counterclockwise and inward** around a low.",
        "A **cold front** is drawn as a blue line with **triangles**, and a **warm front** as a red line with **half circles**. The symbols sit on the side the front is moving toward.",
      ],
      visual: {
        name: "surface-analysis",
        props: { showLabels: true, showWind: true },
        alt: "Fictional surface weather map of the training area with a high and a low, curved isobars, wind arrows, a cold front with triangles and a warm front with half circles, labeled as example data.",
      },
      callouts: [
        {
          kind: "note",
          title: "Example data, not live weather",
          text: "This map is a fictional example drawn for Contrail, not a real chart. For a real flight, get an official briefing from Flight Service (1-800-WX-BRIEF or 1800wxbrief.com) and check aviationweather.gov.",
        },
        {
          kind: "simplified",
          text: "Real surface analysis charts are much busier, with more isobars, station reports and other lines such as troughs. Our map keeps only the main features.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx4-identify-cold-front",
        format: "identify",
        conceptIds: ["cold-fronts"],
        prompt: "The names on this example map are hidden. Select the cold front.",
        visual: {
          name: "surface-analysis",
          props: { showLabels: false, showWind: true },
          alt: "Fictional surface weather map with its names hidden. The pressure centers, isobars and fronts can each be selected.",
        },
        answer: "cold-front",
        explanation:
          "The cold front is the line with triangles. The triangles point the way the front is moving, into the warmer air ahead of it. The warm front has half circles instead.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "cold-fronts",
      title: "Cold fronts",
      body: [
        "At a **cold front**, cold, dense air pushes in and slides under the warmer air like a snowplow. The front is **steep**, so the warm air is forced up quickly. Cold fronts move faster than warm fronts, often 25 to 30 mph, and a few have moved at up to 60 mph.",
        "If the warm air ahead is unstable, that fast lift builds **towering cumulus** and **cumulonimbus**, the clouds that make thunderstorms. The weather comes in a **narrow band** along or just ahead of the front: heavy showers, and sometimes lightning, hail and gusty winds. A **squall line**, a long line of thunderstorms, can form along or ahead of the front.",
        "As a typical cold front passes, the **wind shifts** sharply and turns **gusty**, often from the south or southwest to the west or northwest. Temperature and **dew point** (a measure of the moisture in the air) **drop quickly**. Pressure, which fell as the front came closer, **bottoms out and starts to rise**. Behind the front the sky usually clears, visibility becomes good, and the air is cooler.",
      ],
      visual: {
        name: "front-cross-section",
        props: { type: "cold", showLabels: true },
        alt: "Side view of a cold front, not to scale: a steep wedge of cold air pushing under warm air, which rises into tall cumulonimbus clouds with showers near the front.",
      },
      callouts: [
        {
          kind: "example",
          title: "Example data, not live weather",
          text: "Before a cold front reaches fictional Granite City, the wind is from the south at 12 knots, the air is warm and humid, and the pressure is falling. Towering cumulus build to the west. An hour after the front passes, the wind is from the northwest at 18 knots with gusts, it is 8 °C cooler, and the sky is clearing.",
        },
        {
          kind: "safety",
          title: "Wait it out",
          text: "A line of storms along a cold front can stretch for hundreds of miles. Flying under or through it is dangerous. The safe choice is usually to stay on the ground until the front has passed, which for a cold front often takes only a few hours.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx4-cold-front-scenario",
        format: "scenario",
        conceptIds: ["cold-fronts"],
        scenario:
          "Example data, not live weather: Jordan is getting ready for a local flight at fictional Alder Field. The briefing shows a strong cold front about an hour to the west, moving toward the airport. Towering cumulus clouds are building on the western horizon, and the pressure is falling.",
        prompt: "What weather should Jordan expect as the front arrives?",
        options: [
          { id: "sudden", text: "A narrow band of showers or storms, gusty winds and a sharp wind shift, then clearing" },
          {
            id: "drizzle",
            text: "Many hours of light drizzle, low layered clouds and fog spreading in slowly",
            feedback: "That slow, widespread weather fits a warm front. A cold front brings its weather in a narrow, fast-moving band.",
          },
          {
            id: "calm",
            text: "Calm winds and steady weather, because fronts only affect high altitudes",
            feedback: "Fronts reach right down to the surface. The wind shift and gusts at a cold front are felt on the runway.",
          },
          {
            id: "rising",
            text: "Steadily rising pressure and clearing skies before the front arrives",
            feedback: "Pressure falls as a front approaches. It bottoms out as the front passes and rises afterward, when the sky clears.",
          },
        ],
        answer: "sudden",
        explanation:
          "A cold front lifts warm air quickly, so its weather comes in a narrow band of showers and sometimes thunderstorms, with gusty winds and a sharp wind shift. Behind it, pressure rises and the sky usually clears. Jordan would be wise to wait until it has passed.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "warm-fronts",
      title: "Warm fronts",
      body: [
        "At a **warm front**, warm air moves in and slides **up and over** the cooler air ahead of it. The slope is **gentle**, so the warm air rises slowly over a long distance. Warm fronts move slowly, typically 10 to 25 mph, and can take days to pass.",
        "Because the lifting is gradual, a warm front makes **widespread layered clouds** and **steady precipitation** far ahead of the front. The first sign is often thin, high **cirrus**. As the front gets closer, the clouds get lower and thicker: cirrostratus, then altostratus, then low, gray **nimbostratus** with steady rain, snow or drizzle.",
        "Ahead of a warm front, expect **low ceilings** (the lowest cloud layer covering most of the sky is close to the ground), **poor visibility** and often **fog**, over a wide area. Pressure keeps falling until the front passes. Afterward, the temperature rises, the wind shifts, often from southeast to southwest, and the weather slowly improves. In summer, thunderstorms can form along a warm front too.",
      ],
      visual: {
        name: "front-cross-section",
        props: { type: "warm", showLabels: true },
        alt: "Side view of a warm front, not to scale: warm air sliding up over a long, gentle wedge of cold air, with cirrus far ahead, then altostratus and nimbostratus, and steady precipitation over a wide area ahead of the front.",
      },
      callouts: [
        {
          kind: "example",
          title: "Example data, not live weather",
          text: "Priya plans to fly from fictional Eagle Lake to Dunmore Regional, and a warm front is moving toward her from beyond Dunmore. At Eagle Lake, thin cirrus is high overhead and the visibility is 10 miles. Halfway, a layer of cloud has lowered to 6,000 ft, with haze. Near Dunmore the sky is overcast at 1,000 ft, with drizzle and 1 mile visibility. Priya decides to wait at Eagle Lake until the front passes.",
        },
        {
          kind: "note",
          title: "Warm and cold fronts compared",
          text: "Warm fronts give plenty of warning, then bring low ceilings, poor visibility and steady rain over a wide area for a long time. Cold fronts arrive faster with little warning and bring sudden storms, gusty winds and turbulence, but they usually pass within a few hours.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx4-warm-front-clouds",
        format: "order",
        conceptIds: ["warm-fronts"],
        prompt:
          "A warm front is slowly approaching your airport. Put the clouds in the order you would usually see them, starting with the first sign of the front.",
        items: [
          { id: "cirrus", text: "Thin, high cirrus" },
          { id: "cirrostratus", text: "A milky veil of cirrostratus" },
          { id: "altostratus", text: "A gray middle layer of altostratus" },
          { id: "nimbostratus", text: "Low, gray nimbostratus with steady rain" },
        ],
        explanation:
          "Warm air rises along a long, gentle slope, so the highest clouds appear far ahead of the front. As the front gets closer, the clouds get lower and thicker, ending with nimbostratus and steady precipitation near the front.",
        difficulty: 3,
      },
    },
    {
      type: "question",
      question: {
        id: "wx4-which-front",
        format: "multiple-choice",
        conceptIds: ["warm-fronts", "cold-fronts"],
        prompt:
          "Which usually gives plenty of warning, then brings low ceilings, poor visibility and steady rain over a wide area?",
        options: [
          { id: "warm", text: "A warm front" },
          {
            id: "cold",
            text: "A cold front",
            feedback: "Cold fronts arrive quickly with little warning, and their weather comes in a narrow band of showers and storms.",
          },
          {
            id: "squall",
            text: "A squall line",
            feedback: "A squall line is a narrow line of intense thunderstorms that moves quickly, not a wide area of steady rain.",
          },
          {
            id: "air-mass",
            text: "An air mass far from any front",
            feedback: "Most weather happens along fronts, the boundaries between air masses, not in the middle of one.",
          },
        ],
        answer: "warm",
        explanation:
          "A warm front lifts warm air slowly along a gentle slope. Its high clouds show up far ahead, and then low ceilings, poor visibility and steady precipitation cover a wide area until it passes.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "stationary-and-occluded",
      title: "Stationary and occluded fronts",
      body: [
        "When neither air mass is strong enough to push the other, the boundary stays in place. This is a **stationary front**. Warm air still rises along it, so it can bring clouds and precipitation, usually a mix of warm front and cold front weather, and that weather can sit over the same area for **days**. On a map, it alternates red half circles and blue triangles on opposite sides of the line.",
        "Cold fronts move faster than warm fronts, so a cold front often **catches up** with a warm front. Where they merge, the warm air between them is forced up off the surface. This is an **occluded front**. On a map it is a purple line with triangles and half circles on the same side.",
        "As an occluded front approaches, you get **warm front weather first**, followed right away by **cold front weather**. If the lifted air is unstable, thunderstorms can be **embedded**, meaning hidden inside the layered clouds, along with rain and fog.",
      ],
      callouts: [
        {
          kind: "simplified",
          text: "There are two kinds of occluded front, a cold front occlusion and a warm front occlusion, depending on which of the two cold air masses is colder. Both bring warm front weather followed by cold front weather, so this course treats them together.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx4-occluded-tf",
        format: "true-false",
        conceptIds: ["stationary-occluded-fronts"],
        prompt: "An occluded front forms when a warm front catches up with a cold front.",
        answer: false,
        explanation:
          "False. Cold fronts usually move faster, so it is the cold front that catches up with the warm front. As an occluded front passes, warm front weather is followed right away by cold front weather.",
        difficulty: 2,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "wx4-p-warmer-surface",
      format: "multiple-choice",
      conceptIds: ["air-masses"],
      prompt: "A cold, dry air mass moves over a much warmer surface. What weather becomes more likely?",
      options: [
        { id: "unstable", text: "Cumulus clouds, showers and bumpy air, with good visibility" },
        {
          id: "stable",
          text: "Flat stratus clouds, fog and poor, hazy visibility",
          feedback: "That happens when air moves over a colder surface and becomes stable.",
        },
        {
          id: "no-change",
          text: "No change, because an air mass keeps its properties forever",
          feedback: "Air masses change as they move. The surface below warms or cools them and can add moisture.",
        },
        {
          id: "freezing-rain",
          text: "Freezing rain, because the air mass is cold",
          feedback: "Freezing rain needs liquid rain falling into a layer of below-freezing air. Warming from below makes air unstable instead.",
        },
      ],
      answer: "unstable",
      explanation:
        "Heating from below makes the air unstable, so rising currents build cumulus clouds, showers and turbulence. Because the air mixes upward, haze and smoke are carried away and surface visibility is usually good.",
      difficulty: 2,
    },
    {
      id: "wx4-p-pressure-tf",
      format: "true-false",
      conceptIds: ["cold-fronts", "warm-fronts"],
      prompt: "As a front approaches an airport, the pressure there usually falls, and after the front passes it usually rises.",
      answer: true,
      explanation:
        "True. Pressure typically falls as a front approaches and rises after it passes. A falling pressure trend in weather reports can be an early sign that a front is on its way.",
      difficulty: 1,
    },
    {
      id: "wx4-p-identify-warm-front",
      format: "identify",
      conceptIds: ["warm-fronts"],
      prompt: "The names on this example map are hidden. Select the warm front.",
      visual: {
        name: "surface-analysis",
        props: { showLabels: false, showWind: true },
        alt: "Fictional surface weather map with its names hidden. The pressure centers, isobars and fronts can each be selected.",
      },
      answer: "warm-front",
      explanation:
        "The warm front is the line with half circles. They sit on the side the front is moving toward, into the cooler air ahead of it. The line with triangles is the cold front.",
      difficulty: 2,
    },
    {
      id: "wx4-p-front-arrival",
      format: "numeric",
      conceptIds: ["cold-fronts"],
      prompt:
        "Example data, not live weather: a cold front is 90 statute miles west of fictional Cedar Valley and moving toward it at 30 mph. If it keeps that speed, in how many hours will it reach Cedar Valley?",
      given: [
        { label: "Distance to the front", value: "90 statute miles" },
        { label: "Speed of the front", value: "30 mph" },
      ],
      answer: 3,
      tolerance: 0,
      unit: "hours",
      explanation:
        "Time = distance / speed = 90 / 30 = 3 hours. Cold fronts often move 25 to 30 mph, faster than warm fronts, so their weather can arrive sooner than you might expect.",
      difficulty: 2,
    },
    {
      id: "wx4-p-stationary-scenario",
      format: "scenario",
      conceptIds: ["stationary-occluded-fronts"],
      scenario:
        "Example data, not live weather: for three days, a front has stayed in the same place across the fictional training area. Neither the cold air to the north nor the warm air to the south is pushing it. Low clouds and light rain keep coming back.",
      prompt: "What kind of front is this?",
      options: [
        { id: "stationary", text: "A stationary front" },
        {
          id: "occluded",
          text: "An occluded front",
          feedback: "An occluded front forms when a cold front catches up with a warm front, and it moves along with its low.",
        },
        {
          id: "cold",
          text: "A cold front",
          feedback: "A cold front is cold air advancing. It usually passes in a few hours and is followed by clearing.",
        },
        {
          id: "warm",
          text: "A warm front",
          feedback: "A warm front moves slowly, but it does move, as warm air replaces the colder air.",
        },
      ],
      answer: "stationary",
      explanation:
        "When the two air masses are about equal, neither pushes the other, and the front stays put. Warm air still rises along it, so clouds and precipitation can linger over the same area for days.",
      difficulty: 3,
    },
    {
      id: "wx4-p-identify-cold-air",
      format: "identify",
      conceptIds: ["cold-fronts"],
      prompt:
        "This side view of a cold front has its names hidden. Select the dense air mass that slides under the other one like a snowplow.",
      visual: {
        name: "front-cross-section",
        props: { type: "cold", showLabels: false },
        alt: "Side view of a cold front with its names hidden. The air masses, the frontal surface, the clouds and the precipitation can each be selected.",
      },
      answer: "cold-air",
      explanation:
        "The cold air is denser, so it stays low and pushes under the warm air, forcing it up the steep frontal surface into tall clouds.",
      difficulty: 2,
    },
  ],
};

export default lesson;
