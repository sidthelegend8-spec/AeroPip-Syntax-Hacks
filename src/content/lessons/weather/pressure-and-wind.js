import { ACS_PRIVATE, AIM, AWH, PHAK, cfr14 } from "../../references";

const lesson = {
  id: "pressure-and-wind",
  subjectId: "weather",
  order: 2,
  title: "Pressure and Wind",
  summary:
    "Learn how air pressure is measured, why the altimeter setting matters, how highs and lows drive the wind, and where local breezes come from.",
  objective:
    "Explain atmospheric pressure and how the altimeter setting corrects for it, including why flying from high to low pressure is dangerous, describe highs and lows, explain why wind blows from high to low and turns (clockwise out of highs and counterclockwise into lows in the Northern Hemisphere), and describe sea, land, valley and mountain breezes.",
  estimatedMinutes: 10,
  concepts: [
    {
      id: "atmospheric-pressure",
      label: "Atmospheric pressure",
      description:
        "Air pressure is the weight of the air above, measured with a barometer in inches of mercury or hectopascals. Stations convert their station pressure to sea level pressure so they can be compared.",
    },
    {
      id: "altimeter-setting",
      label: "The altimeter setting",
      description:
        "The altimeter setting makes the altimeter read field elevation on the ground. Flying toward lower pressure without updating it makes the altimeter read too high: high to low, look out below.",
    },
    {
      id: "pressure-systems",
      label: "Highs, lows and isobars",
      description:
        "Isobars join places with equal pressure. Highs have sinking air and usually fair weather; lows have rising air that tends to bring clouds and precipitation.",
    },
    {
      id: "wind-circulation",
      label: "Why wind blows and turns",
      description:
        "Wind blows from high toward low pressure, stronger where isobars are close. Coriolis force and friction make the surface wind spiral clockwise out of highs and counterclockwise into lows in the Northern Hemisphere.",
    },
    {
      id: "local-winds",
      label: "Local winds",
      description:
        "Uneven heating makes small daily winds: sea and lake breezes by day and land breezes at night, valley breezes up the slopes by day and mountain breezes down them at night.",
    },
  ],
  references: [
    { ...AWH, section: "Chapter 8: Atmospheric Pressure and Altimetry (8.2 Atmospheric Pressure, 8.4.1.2.1 Altimeter Setting)" },
    { ...AWH, section: "Chapter 10: Wind (10.2 to 10.6: forces that affect the wind, upper air and surface wind, local winds)" },
    { ...AWH, section: "Chapter 12: Vertical Motion and Clouds (12.4.2 Frictional Effects)" },
    { ...AWH, section: "Chapter 25: Analysis (Table 25-2 Common Weather Chart Symbols, 25.2.3 Surface Analysis Chart)" },
    {
      ...PHAK,
      section:
        "Chapter 12: Weather Theory (Coriolis Force, Measurement of Atmosphere Pressure, Wind Patterns, Convective Currents, Wind and Pressure Representation on Surface Weather Maps)",
    },
    { ...AIM, section: "Chapter 7, Section 2: Barometric Altimeter Errors and Setting Procedures (7-2-3)" },
    cfr14("91.121", "Altimeter settings"),
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task C: Weather Information (PA.I.C.K2b, PA.I.C.K3b)" },
  ],
  steps: [
    {
      type: "concept",
      id: "air-pressure",
      title: "Air pressure and how it is measured",
      body: [
        "**Atmospheric pressure** is the force of the air pressing on everything around it, caused by the weight of the air above. It pushes in all directions, not just down.",
        "Pressure is measured with a **barometer**. The most common kind, the **aneroid barometer**, uses a small sealed metal can that squeezes in or puffs out as the pressure changes. In the United States, pilots work in **inches of mercury (inHg)**. Weather charts use **hectopascals (hPa)**, also called **millibars (mb)**.",
        "The pressure measured at an airport is its **station pressure**. Higher airports have less air above them, so their station pressure is lower. To compare stations fairly, each one converts its reading to **sea level pressure**, adding about **1 inHg for every 1,000 ft** of elevation. Weather maps show these sea level values.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Converting to sea level",
          text: "Example data, not live weather: fictional Alder Field, at 420 ft, measures a station pressure of 29.60 inHg. Adding about 0.42 inHg for its elevation gives a sea level pressure of about 30.02 inHg.",
        },
        {
          kind: "simplified",
          text: "The 1 inHg per 1,000 ft rule is a rough guide for learning the idea. Weather stations make this conversion more precisely.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx2-sea-level-pressure",
        format: "numeric",
        conceptIds: ["atmospheric-pressure"],
        prompt:
          "A weather station at a fictional mountain airport, elevation 4,000 ft, measures a station pressure of 25.95 inHg. About what sea level pressure will it report? Use the rule of thumb and enter inches of mercury.",
        given: [
          { label: "Station elevation", value: "4,000 ft" },
          { label: "Station pressure", value: "25.95 inHg" },
          { label: "Rule of thumb", value: "Add about 1 inHg per 1,000 ft" },
        ],
        answer: 29.95,
        tolerance: 0.1,
        unit: "inHg",
        explanation:
          "Add about 1 inHg for each 1,000 ft of elevation: 4 × 1 = 4 inHg. 25.95 plus 4 = about 29.95 inHg, which is close to the standard 29.92.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "altimeter-setting",
      title: "The altimeter setting",
      body: [
        "An altimeter measures pressure and shows it as altitude, using the standard atmosphere. But the real pressure changes from place to place and hour to hour. To correct for it, you turn a knob until the local **altimeter setting** shows in the small **Kollsman window** on the altimeter's face.",
        "The altimeter setting is the value that makes the altimeter show the airport's **field elevation**, its height above sea level, while the airplane sits there on the ground. In flight, the altimeter then shows your altitude above **mean sea level (MSL)**.",
        "Pilots get the altimeter setting from the airport's weather broadcast, from air traffic control or from a weather briefing. Below **18,000 ft MSL**, the rules say to use a current setting from a station along your route and within **100 nautical miles**. At and above 18,000 ft MSL, every pilot sets **29.92**.",
      ],
      visual: {
        name: "altimeter",
        props: { feet: 420, setting: 30.12 },
        alt: "Three-pointer altimeter reading 420 feet, the elevation of fictional Alder Field, with 30.12 in the Kollsman window.",
      },
      callouts: [
        {
          kind: "example",
          title: "Setting up at Alder Field",
          text: "Example data, not live weather: before departing fictional Alder Field (KALD, elevation 420 ft), Sam hears an altimeter setting of 30.12 on the airport's weather broadcast. With 30.12 set, the altimeter reads 420 ft.",
        },
        {
          kind: "note",
          title: "A quick ground check",
          text: "On the ground with the current setting dialed in, the altimeter should read close to the field elevation. The FAA says that if it is off by 75 ft or more, its accuracy is questionable and a repair station should check it.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx2-ground-reading",
        format: "multiple-choice",
        conceptIds: ["altimeter-setting"],
        prompt: "You are on the ground at an airport and set the current local altimeter setting. What should the altimeter read?",
        options: [
          { id: "elevation", text: "The airport's elevation above sea level" },
          {
            id: "zero",
            text: "Zero, because the airplane is on the ground",
            feedback: "With the local setting, the altimeter shows height above sea level, not height above the runway.",
          },
          {
            id: "standard",
            text: "29.92, the standard sea level pressure",
            feedback: "29.92 is a pressure in inches of mercury, shown in the Kollsman window. The altimeter's hands show feet.",
          },
          {
            id: "pattern",
            text: "The airport's traffic pattern altitude",
            feedback: "Pattern altitude is usually about 1,000 ft above the field. On the ground, the altimeter should read the field elevation.",
          },
        ],
        answer: "elevation",
        explanation:
          "The altimeter setting is the value that makes the altimeter read the field elevation on the ground. If the reading is off by 75 ft or more, the altimeter should be checked.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "high-to-low",
      title: "High to low, look out below",
      body: [
        "Suppose you set the altimeter before takeoff and then fly toward an area of **lower pressure** without updating it. The altimeter takes the lower pressure to mean you have climbed, so it **reads higher than your true altitude**. You are lower than you think, closer to the ground and to obstacles.",
        "An error of 1 inHg in the setting means an error of about **1,000 ft**, so 0.10 inHg is about 100 ft. Pilots remember the danger with an old saying: **high to low, look out below.** Flying from warm air into much colder air fools the altimeter the same way, making it read too high.",
        "The fix is simple: keep updating the altimeter setting from stations along your route. It works the other way too: flying from low to high pressure without updating makes the altimeter read lower than your true altitude.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Forgetting to update",
          text: "You leave with 30.12 set. Your destination reports 29.62, which is 0.50 inHg lower. If you never update, the altimeter will read about 500 ft too high near the destination. When it shows 3,000 ft, you are really near 2,500 ft.",
        },
        {
          kind: "safety",
          title: "Most dangerous near terrain",
          text: "An altimeter that reads too high is most dangerous over hills, mountains and tall towers, especially at night or in poor visibility. Low pressure and very cold air together make the error worse. Keep the setting current for the whole flight.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx2-forgot-to-update",
        format: "numeric",
        conceptIds: ["altimeter-setting"],
        prompt:
          "You took off with 30.12 set in the altimeter. You are now flying toward lower pressure, and a station along your route reports 29.82, but you have not updated the setting. The altimeter shows 4,500 ft. About what is your true altitude? Enter feet MSL.",
        given: [
          { label: "Setting in the altimeter", value: "30.12 inHg" },
          { label: "Current setting along the route", value: "29.82 inHg" },
          { label: "Altimeter reading", value: "4,500 ft" },
          { label: "Rule of thumb", value: "1 inHg ≈ 1,000 ft" },
        ],
        answer: 4200,
        tolerance: 50,
        unit: "ft MSL",
        explanation:
          "The setting is 0.30 inHg too high, worth about 300 ft. Flying from high to low pressure, the altimeter reads too high, so you are at about 4,500 minus 300 = 4,200 ft MSL. Updating to 29.82 would bring the reading down to about 4,200 ft.",
        difficulty: 3,
      },
    },
    {
      type: "concept",
      id: "highs-and-lows",
      title: "Highs, lows and isobars",
      body: [
        "Weather maps show sea level pressure with **isobars**, lines that join places with the same pressure. Each line is labeled in hectopascals, such as 1012 or 1016. They work like the contour lines on a hiking map, but for pressure instead of height.",
        "A **high** (marked **H**) is an area where the pressure is higher than all around it. A **low** (marked **L**) is an area where the pressure is lower than all around it. A long stretch of high pressure is called a **ridge**, and a long stretch of low pressure is a **trough**.",
        "In a high, air **sinks** and warms as it comes down, which tends to dry up clouds, so highs usually bring **fair weather**. In a low, air flows in and **rises**, cooling as it goes, which tends to build **clouds and precipitation** when the air is moist. Steadily rising pressure often means better weather is coming, and falling pressure often means worse weather.",
      ],
      visual: {
        name: "surface-analysis",
        props: { showLabels: true, showWind: false },
        alt: "Fictional example weather map with a high-pressure center H and a low-pressure center L, each ringed by isobars labeled in hectopascals, and two fronts running from the low. Labeled example data, not live weather.",
      },
      callouts: [
        {
          kind: "example",
          title: "Reading the fictional map",
          text: "Example data, not live weather: the isobars around the H read 1016 and then 1020 nearer the center, so pressure rises toward the middle of the high. Around the L they read 1008, 1004 and 1000, so pressure falls toward the middle of the low. The colored lines leaving the low are fronts, which come later in this course.",
        },
        {
          kind: "simplified",
          text: "Fair weather with a high and clouds with a low are tendencies, not promises. For a real flight, check the actual reports and forecasts in an official briefing.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx2-identify-isobars",
        format: "identify",
        conceptIds: ["pressure-systems"],
        prompt: "On this fictional weather map, select the lines that join places with the same air pressure.",
        visual: {
          name: "surface-analysis",
          props: { showLabels: false, showWind: false },
          alt: "Fictional example weather map with the names hidden, showing two pressure centers, curved lines around them and two fronts. Each feature can be selected.",
        },
        answer: "isobars",
        explanation:
          "Isobars join places with equal sea level pressure, and each one is labeled in hectopascals. The colored lines with triangles and half circles are fronts, which come later in the course.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "why-wind-blows",
      title: "Why the wind blows and turns",
      body: [
        "Air moves from **high pressure toward low pressure**, pushed by the difference between them. The bigger the pressure change over a distance, the stronger the push. On a weather map, **isobars packed close together mean strong wind**, and isobars spread far apart mean light wind.",
        "The Earth spins under the moving air. Seen from the ground, this bends the air's path to the **right in the Northern Hemisphere**, and to the left in the Southern Hemisphere. This bending is called the **Coriolis force**. It is zero at the equator, strongest near the poles, and stronger when the wind is faster. A few thousand feet up, it turns the wind until it blows **along the isobars** instead of across them.",
        "Near the ground, **friction** with trees, hills and buildings slows the wind, so Coriolis bends it less, and the wind cuts across the isobars at an angle toward the low. The result in the Northern Hemisphere: the surface wind spirals **clockwise and outward from a high**, and **counterclockwise and inward into a low**.",
        "Because of friction, the wind about 2,000 ft above the ground is usually stronger than the surface wind, and it comes from a direction about 20 to 40 degrees farther to the right (clockwise). Winds are always named for the direction they blow **from**.",
      ],
      visual: {
        name: "surface-analysis",
        props: { showLabels: true, showWind: true },
        alt: "Fictional example weather map with small arrows showing the surface wind blowing clockwise and outward around the high and counterclockwise and inward around the low.",
      },
      callouts: [
        {
          kind: "example",
          title: "Tailwind from a high",
          text: "You are flying from west to east past a high. On the north side of the high, the clockwise flow blows from west to east, giving you a tailwind. On the south side it blows from east to west, a headwind.",
        },
        {
          kind: "simplified",
          title: "Not a real push",
          text: "Coriolis is called an apparent force because nothing actually pushes the air sideways. The air keeps going its own way while the Earth turns underneath it. This course describes the Northern Hemisphere.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx2-low-circulation",
        format: "multiple-choice",
        conceptIds: ["wind-circulation"],
        prompt: "In the Northern Hemisphere, how does the surface wind move around a low-pressure center?",
        options: [
          { id: "ccw-in", text: "Counterclockwise and inward, toward the center" },
          {
            id: "cw-out",
            text: "Clockwise and outward, away from the center",
            feedback: "That is how the surface wind moves around a high.",
          },
          {
            id: "ccw-out",
            text: "Counterclockwise and outward, away from the center",
            feedback: "Air flows toward lower pressure, so near the ground it spirals in toward a low, not out of it.",
          },
          {
            id: "straight",
            text: "Straight in toward the center from every side",
            feedback: "Coriolis force bends the moving air to the right, so it spirals in instead of flowing straight to the center.",
          },
        ],
        answer: "ccw-in",
        explanation:
          "Air flows toward the low, Coriolis bends it to the right, and friction lets it cut across the isobars. The result is a counterclockwise spiral inward. Around a high it is clockwise and outward.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "local-winds",
      title: "Local winds: breezes by day and night",
      body: [
        "Some winds are made locally by uneven heating. **Land heats up and cools down faster than water.** Air over the warmer surface rises and the pressure there drops, so air from over the cooler surface flows in to replace it. These **local winds** cover small areas for a few hours, too small and too short for Coriolis to bend them much.",
        "On a sunny day, land beside the sea or a large lake gets warmer than the water, so a **sea breeze** (or **lake breeze**) blows from the water onto the land. At night the land cools faster than the water, and a usually weaker **land breeze** blows from the land out over the water.",
        "Mountains do something similar. By day, sunny slopes warm the air touching them, and a **valley breeze** flows **up** the slopes. At night the slopes chill the air touching them, and the cold, heavy air drains **down** into the valley as a **mountain breeze**.",
      ],
      callouts: [
        {
          kind: "example",
          title: "An afternoon lake breeze",
          text: "Example data, not live weather: at a fictional airport on the shore of a large lake, the wind is calm at dawn. By mid-afternoon on a sunny summer day, a lake breeze blows in off the water at 10 knots, so pilots take off and land on the runway that points toward the lake.",
        },
        {
          kind: "note",
          title: "The sea breeze front",
          text: "Where a sea breeze pushes inland, its leading edge can bring a sudden wind shift and a line of cumulus clouds, and sometimes showers.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx2-lake-breeze-scenario",
        format: "scenario",
        conceptIds: ["local-winds"],
        scenario:
          "Example data, not live weather: Diego flies from a fictional airport right on the shore of a large lake. The morning was calm. Now it is a sunny summer afternoon, and the weather maps show only light winds across the whole region.",
        prompt: "Which local wind should Diego expect at the airport this afternoon?",
        options: [
          { id: "lake-breeze", text: "A lake breeze blowing from the water onto the land" },
          {
            id: "land-breeze",
            text: "A land breeze blowing from the land out over the water",
            feedback: "A land breeze usually blows at night, when the land is cooler than the water.",
          },
          {
            id: "mountain-breeze",
            text: "A mountain breeze flowing downhill toward the shore",
            feedback: "A mountain breeze is a nighttime downhill wind in mountain valleys. This is a sunny afternoon beside a lake.",
          },
          {
            id: "calm",
            text: "No wind at all, because the regional winds are light",
            feedback: "Light regional winds are exactly when local breezes are easiest to notice.",
          },
        ],
        answer: "lake-breeze",
        explanation:
          "By afternoon the land is warmer than the lake. Air over the land rises, the pressure there drops, and cooler air flows in from the lake. That onshore wind is a lake breeze, the lake version of a sea breeze.",
        difficulty: 2,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "wx2-p-match-pressure-terms",
      format: "match",
      conceptIds: ["atmospheric-pressure", "altimeter-setting", "pressure-systems"],
      prompt: "Match each term with its meaning.",
      pairs: [
        { id: "station", term: "Station pressure", definition: "The pressure actually measured at the airport" },
        { id: "sea-level", term: "Sea level pressure", definition: "A station's pressure converted to sea level for comparing" },
        { id: "setting", term: "Altimeter setting", definition: "Makes the altimeter read field elevation on the ground" },
        { id: "isobar", term: "Isobar", definition: "A line joining places with the same pressure" },
        { id: "hpa", term: "Hectopascal", definition: "The pressure unit used on weather charts" },
      ],
      explanation:
        "Station pressure is measured at the field and converted to sea level pressure for maps, where isobars join equal values in hectopascals. The altimeter setting is what pilots dial in so the altimeter reads correctly.",
      difficulty: 2,
    },
    {
      id: "wx2-p-29-92-tf",
      format: "true-false",
      conceptIds: ["altimeter-setting"],
      prompt: "On a VFR flight at 5,500 ft MSL, you should keep 29.92 set in the altimeter for the whole flight.",
      answer: false,
      explanation:
        "False. Below 18,000 ft MSL, set a current altimeter setting from a station along your route within 100 NM, and update it as you go. 29.92 is used at and above 18,000 ft MSL.",
      difficulty: 1,
    },
    {
      id: "wx2-p-identify-high",
      format: "identify",
      conceptIds: ["pressure-systems", "wind-circulation"],
      prompt: "On this fictional weather map, select the pressure center where the surface wind spirals clockwise and outward.",
      visual: {
        name: "surface-analysis",
        props: { showLabels: false, showWind: true },
        alt: "Fictional example weather map with the names hidden. Small arrows show the surface wind around two pressure centers. Each feature can be selected.",
      },
      answer: "high",
      explanation:
        "In the Northern Hemisphere, the surface wind spirals clockwise and outward from a high, marked H. Around the low, marked L, it spirals counterclockwise and inward.",
      difficulty: 1,
    },
    {
      id: "wx2-p-isobar-spacing",
      format: "multiple-choice",
      conceptIds: ["pressure-systems", "wind-circulation"],
      prompt: "On a weather map, what do isobars packed closely together tell you?",
      options: [
        { id: "strong", text: "The wind there is strong" },
        {
          id: "light",
          text: "The wind there is light or calm",
          feedback: "Widely spaced isobars mean light wind. Closely packed ones mean a big pressure change over a short distance.",
        },
        {
          id: "front",
          text: "A front is passing through there",
          feedback: "Fronts have their own symbols, triangles and half circles. Isobar spacing tells you about wind strength.",
        },
        {
          id: "high",
          text: "The pressure there is high",
          feedback: "Spacing shows how fast the pressure changes over a distance, not whether it is high or low.",
        },
      ],
      answer: "strong",
      explanation:
        "Close isobars mean the pressure changes a lot over a short distance, so the push from high to low is strong, and so is the wind. Widely spaced isobars mean lighter wind.",
      difficulty: 2,
    },
    {
      id: "wx2-p-westbound-low",
      format: "scenario",
      conceptIds: ["wind-circulation"],
      scenario:
        "Example data, not live weather: Lena plans a long flight from east to west. A low-pressure center sits across her route, and she can pass either north or south of it. She would like a tailwind.",
      prompt: "Which side of the low should she choose?",
      options: [
        { id: "north", text: "The north side, where the wind blows from east to west" },
        {
          id: "south",
          text: "The south side, where the wind blows from east to west",
          feedback: "On the south side of a low, the counterclockwise flow blows from west to east, a headwind for a westbound flight.",
        },
        {
          id: "either",
          text: "Either side, because the wind is the same all around a low",
          feedback: "The wind blows in opposite directions on opposite sides of a low.",
        },
        {
          id: "center",
          text: "Straight across the center, to save distance",
          feedback: "The center of a low is where air rises, often with clouds and precipitation. It is not a good place to look for a tailwind.",
        },
      ],
      answer: "north",
      explanation:
        "In the Northern Hemisphere, the wind circles a low counterclockwise. On the north side it blows from east to west, a tailwind for Lena. On the south side it blows from west to east, a headwind.",
      difficulty: 3,
    },
    {
      id: "wx2-p-night-valley",
      format: "multiple-choice",
      conceptIds: ["local-winds"],
      prompt: "On a clear night in a mountain valley, which way does the local wind usually blow?",
      options: [
        { id: "downslope", text: "Down the slopes into the valley" },
        {
          id: "upslope",
          text: "Up the slopes out of the valley",
          feedback: "That is the valley breeze, which blows uphill during the day when the slopes are warm.",
        },
        {
          id: "sea",
          text: "From the sea onto the land",
          feedback: "That is a sea breeze, a daytime wind along coasts.",
        },
        {
          id: "calm",
          text: "It always stays calm at night",
          feedback: "Cooling slopes chill the air touching them, and that cold, heavy air flows downhill.",
        },
      ],
      answer: "downslope",
      explanation:
        "At night, the slopes cool the air touching them. That colder, denser air drains downhill into the valley as a mountain breeze. By day the flow reverses into an uphill valley breeze.",
      difficulty: 2,
    },
  ],
};

export default lesson;
