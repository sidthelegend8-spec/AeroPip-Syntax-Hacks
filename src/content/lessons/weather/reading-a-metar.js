import { ACS_PRIVATE, AIM, AWH, PHAK } from "../../references";

const lesson = {
  id: "reading-a-metar",
  subjectId: "weather",
  order: 6,
  title: "Reading a METAR",
  summary:
    "Decode an airport weather report group by group, find the ceiling, and sort the weather into VFR, MVFR, IFR or LIFR.",
  objective:
    "Decode the main groups of a routine METAR, including the station, date and time, wind, visibility, weather, sky cover, ceiling, temperature and dew point, altimeter setting and remarks, and give the flight category from the ceiling and visibility.",
  estimatedMinutes: 12,
  concepts: [
    {
      id: "metar-structure",
      label: "How a METAR is built",
      description:
        "A METAR is a routine airport weather observation, read left to right in a fixed order: report type, station, day and time in Zulu, the weather groups, then remarks.",
    },
    {
      id: "metar-wind-visibility",
      label: "Wind and visibility",
      description:
        "The wind group gives the direction the wind blows from in degrees true and its speed in knots, with G for gusts and VRB or V for variable direction. Visibility is in statute miles.",
    },
    {
      id: "metar-weather-sky",
      label: "Weather, sky cover and ceiling",
      description:
        "Weather codes combine intensity, a descriptor and the weather, such as -RA or +TSRA. Sky cover is FEW, SCT, BKN or OVC with heights in hundreds of feet AGL, and the ceiling is the lowest BKN or OVC layer or the vertical visibility.",
    },
    {
      id: "metar-temp-altimeter",
      label: "Temperature, altimeter and remarks",
      description:
        "Temperature and dew point are in whole degrees Celsius, with M for minus. A and four digits give the altimeter setting in inches of mercury, and RMK starts the remarks.",
    },
    {
      id: "flight-categories",
      label: "Flight categories",
      description:
        "VFR, MVFR, IFR and LIFR describe the ceiling and visibility, and whichever of the two is worse sets the category.",
    },
  ],
  references: [
    {
      ...AWH,
      section: "Chapter 24, 24.4: Aviation Routine Weather Report (METAR) and Aviation Selected Special Weather Report (SPECI)",
    },
    { ...AWH, section: "Chapter 18, 18.1.1 and 18.1.2: Fog and Mist" },
    {
      ...AIM,
      section: "Chapter 7, Section 1: 7-1-7 Categorical Ceiling and Visibility Conditions, 7-1-10 Weather Observing Programs, 7-1-28 Key to TAF and METAR",
    },
    { ...AIM, section: "Chapter 2, Section 3, 2-3-3: Runway Designators" },
    { ...PHAK, section: "Chapter 13: Aviation Weather Services (Aviation Routine Weather Report (METAR))" },
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task C: Weather Information (PA.I.C.K2a)" },
  ],
  steps: [
    {
      type: "concept",
      id: "what-is-a-metar",
      title: "What a METAR is",
      body: [
        "A **METAR** is an aviation routine weather report: what the weather was at one airport at one moment. Most are issued every hour, near the top of the hour. When the weather changes a lot in between, the station sends a special report called a **SPECI**.",
        "A METAR is written in code and always read **left to right in the same order**: report type, station, day and time, wind, visibility, weather, sky, temperature and dew point, altimeter setting, then remarks. If something is not happening, such as rain, its group is simply left out.",
        "The first groups say what and when. **METAR** or **SPECI** is the report type. The **station** is a four-letter identifier. In the lower 48 states it is **K** plus the airport's three-letter identifier, so Alder Field (ALD) becomes **KALD**. The **date and time** group gives the day of the month, then the hour and minutes in **Zulu** time (UTC, Coordinated Universal Time): **151753Z** means the 15th at 1753Z.",
        "Sometimes a word follows the time. **AUTO** means the report came from a fully automated station with no person overseeing it, and **COR** means the report is a correction of an earlier one.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Example data, not live weather",
          text: "This lesson decodes one report from fictional Alder Field: METAR KALD 151753Z 24012G20KT 6SM -RA BR BKN015 OVC030 18/16 A2992 RMK AO2. KALD is not a real station.",
        },
        {
          kind: "note",
          title: "Where real reports come from",
          text: "Many weather apps and briefings decode METARs into plain words, but pilots still need to read the code in case a source does not. For a real flight, use aviationweather.gov and an official briefing from Flight Service (1-800-WX-BRIEF or 1800wxbrief.com).",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx6-date-time",
        format: "multiple-choice",
        conceptIds: ["metar-structure"],
        prompt:
          "Example data, not live weather: a report from fictional Granite City begins METAR KGRC 081955Z. What does 081955Z tell you?",
        options: [
          { id: "day-zulu", text: "It was observed on the 8th day of the month at 1955 Zulu (UTC)" },
          {
            id: "august-local",
            text: "It was observed on August 19 at 5:55 p.m. local time",
            feedback: "The first two digits are the day of the month, not the month. METAR times are always in Zulu (UTC), not local time.",
          },
          {
            id: "report-number",
            text: "It is the station's 81st report, issued at 9:55 a.m.",
            feedback: "There is no report number. The first two digits are the day of the month, and the last four are the time in Zulu.",
          },
          {
            id: "visibility",
            text: "Visibility was 8 miles when it was observed at 1955Z",
            feedback: "Visibility comes later in the report and ends in SM. This group is only the day and time.",
          },
        ],
        answer: "day-zulu",
        explanation:
          "The date and time group is the day of the month (08), then the hour (19) and minutes (55), always in Zulu time, marked by the Z.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "wind-and-visibility",
      title: "Wind and visibility",
      body: [
        "The **wind group** gives the direction the wind blows **from**, in degrees measured from **true north** and rounded to the nearest 10, then its speed in **knots**. **24012KT** means wind from 240 degrees at 12 knots. A **G** adds the gusts, the peak speed: **24012G20KT** means 12 knots, gusting to 20.",
        "Special cases: **00000KT** means calm. **VRB04KT** means the direction is variable, which is reported when the speed is 6 knots or less, here 4 knots. When a stronger wind swings by 60 degrees or more, a second group shows the range: **21010KT 180V240** means wind from 210 degrees at 10 knots, varying between 180 and 240 degrees.",
        "**Visibility** comes next, in **statute miles (SM)**. **6SM** means 6 statute miles. A fraction gets a space after the whole number, so **1 1/2SM** is one and a half miles. **10SM** means 10 miles or more, and an automated station writes **M1/4SM** for less than 1/4 mile.",
      ],
      callouts: [
        {
          kind: "example",
          title: "The Alder Field report",
          text: "24012G20KT means wind from 240 degrees true at 12 knots, gusting to 20 knots. 6SM means a visibility of 6 statute miles.",
        },
        {
          kind: "note",
          title: "True in print, magnetic on the radio",
          text: "Winds in a written METAR are measured from true north. Winds spoken on ATIS and on ASOS or AWOS radio broadcasts are measured from magnetic north, the same reference used to number runways.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx6-wind-visibility-match",
        format: "match",
        conceptIds: ["metar-wind-visibility"],
        prompt: "Match each METAR group with its meaning.",
        pairs: [
          { id: "calm", term: "00000KT", definition: "Calm wind" },
          { id: "variable", term: "VRB04KT", definition: "Wind direction variable, speed 4 knots" },
          { id: "gusts", term: "27015G25KT", definition: "Wind from 270 degrees at 15 knots, gusting to 25" },
          { id: "visibility", term: "1 1/2SM", definition: "Visibility of one and a half statute miles" },
        ],
        explanation:
          "Wind groups end in KT: three digits of direction, then the speed, with G for gusts or VRB for a variable direction. Visibility groups end in SM.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "weather-codes",
      title: "Weather codes",
      body: [
        "The **present weather** groups use two-letter codes. Common ones are **RA** rain, **DZ** drizzle, **SN** snow, **GR** hail, **PL** ice pellets, **BR** mist, **FG** fog, **HZ** haze and **FU** smoke. A **descriptor** can come in front, such as **SH** showers, **TS** thunderstorm, **FZ** freezing or **BL** blowing.",
        "**Intensity** comes first: **-** means light, **no sign** means moderate, and **+** means heavy. So **-RA** is light rain, **SHRA** is moderate rain showers, **+TSRA** is a thunderstorm with heavy rain, and **-FZRA** is light freezing rain. **VC** means in the vicinity, 5 to 10 statute miles from the station, as in **VCSH**, showers in the vicinity.",
        "A report can have more than one weather group, separated by spaces. In the Alder Field report, **-RA BR** means light rain and mist.",
      ],
      callouts: [
        {
          kind: "note",
          title: "Mist or fog?",
          text: "Both are tiny water droplets near the ground. They are reported as mist (BR) when visibility is 5/8 SM up to less than 7 SM, and as fog (FG) when visibility is less than 5/8 SM.",
        },
        {
          kind: "simplified",
          text: "There are more codes than these, such as UP for unknown precipitation at an automated station. The METAR Decoder later in this lesson explains each group in its reports.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx6-tsra",
        format: "multiple-choice",
        conceptIds: ["metar-weather-sky"],
        prompt: "What does +TSRA mean in a METAR?",
        options: [
          { id: "ts-heavy-rain", text: "A thunderstorm with heavy rain at the station" },
          {
            id: "light-distant",
            text: "Light rain showers with thunder in the distance",
            feedback: "The + means heavy, not light. Storms 5 to 10 miles away would be marked VC, for vicinity.",
          },
          {
            id: "forecast",
            text: "Heavy rain and thunder expected later today",
            feedback: "A METAR reports what is happening now. Forecasts come in a TAF.",
          },
          {
            id: "tornado",
            text: "A tornado with moderate rain at the station",
            feedback: "Moderate intensity has no sign, and a tornado is coded +FC. TS means thunderstorm.",
          },
        ],
        answer: "ts-heavy-rain",
        explanation:
          "Read the code in order: + (heavy), TS (thunderstorm), RA (rain). +TSRA is a thunderstorm with heavy rain.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "sky-and-ceiling",
      title: "Sky cover and the ceiling",
      body: [
        "Each **sky condition** group gives how much of the sky a cloud layer covers, in eighths, then the height of its base. **FEW** is more than none up to 2/8, **SCT** (scattered) is 3/8 to 4/8, **BKN** (broken) is 5/8 to 7/8, and **OVC** (overcast) is 8/8, the whole sky. **SKC** or **CLR** means clear. An automated station uses CLR when it detects no clouds at or below 12,000 ft.",
        "Heights are three digits in **hundreds of feet above ground level (AGL)**, so add two zeros: **BKN015** is a broken layer at **1,500 ft AGL**, and **OVC030** is overcast at 3,000 ft AGL. Layers are listed from lowest to highest. **CB** or **TCU** after a layer marks cumulonimbus or towering cumulus.",
        "The **ceiling** is the height of the **lowest broken or overcast layer**. FEW and SCT layers never make a ceiling. When fog or another obscuration hides the whole sky, the report gives the **vertical visibility (VV)**, how far up into it you can see, and that counts as the ceiling: **VV002** is a 200 ft ceiling.",
        "In the Alder Field report, **BKN015 OVC030** puts the ceiling at **1,500 ft AGL**, the lower of the two layers.",
      ],
      callouts: [
        {
          kind: "note",
          title: "Above the ground, not sea level",
          text: "Cloud heights in a METAR are measured above the station's ground level. Fictional Alder Field sits at 420 ft MSL, so a cloud base at 1,500 ft AGL there is at about 1,920 ft MSL.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx6-find-ceiling",
        format: "numeric",
        conceptIds: ["metar-weather-sky"],
        prompt:
          "Example data, not live weather: a report from fictional Fairhaven shows the sky as FEW008 SCT012 BKN025 OVC040. What is the ceiling? Enter feet AGL.",
        given: [{ label: "Sky condition", value: "FEW008 SCT012 BKN025 OVC040" }],
        answer: 2500,
        tolerance: 0,
        unit: "ft AGL",
        explanation:
          "The ceiling is the lowest broken or overcast layer. FEW008 and SCT012 do not count, so the ceiling is BKN025, a broken layer at 2,500 ft AGL.",
        difficulty: 2,
      },
    },
    {
      type: "interactive",
      id: "try-metar-decoder",
      title: "Try the METAR Decoder",
      widget: "metar-decoder",
      body: [
        "The decoder shows six example reports from fictional stations. Pick one and **tap each group** from left to right to see what it means in plain words.",
        "Before you tap, try to decode the **wind**, the **visibility** and the **ceiling** yourself, then check your answer. If a report has gusts, a variable wind or a VV group, tap it to see how it is read. Glance at the **flight category badge** too; the end of this lesson explains what it means.",
        "These are example reports made for learning, not live weather.",
      ],
    },
    {
      type: "concept",
      id: "temp-altimeter-remarks",
      title: "Temperature, altimeter and remarks",
      body: [
        "The **temperature/dew point** group gives both in whole degrees **Celsius**, separated by a slash. An **M** in front of a number means minus: **04/M02** is 4°C with a dew point of minus 2°C, and **M05/M08** is minus 5°C with a dew point of minus 8°C. When the two numbers are close, the air is nearly saturated, so watch for fog, mist and low clouds.",
        "The **altimeter** group starts with **A** and gives the altimeter setting in inches of mercury, without the decimal point. **A2992** means **29.92 inHg**, and **A3004** means 30.04. You set this number in your altimeter so it reads correctly near that airport.",
        "**RMK** starts the **remarks**, extra details at the end of the report. **AO2** means the report comes from an automated station that can tell what kind of precipitation is falling, such as rain or snow, and **AO1** means one that cannot. **SLP132** gives the sea level pressure, 1013.2 millibars, written without its first digits. Remarks can also hold important details, such as where a thunderstorm is and which way it is moving.",
      ],
      callouts: [
        {
          kind: "example",
          title: "The Alder Field report",
          text: "18/16 means a temperature of 18°C and a dew point of 16°C. They are only 2 degrees apart, which fits the mist in the report. A2992 means an altimeter setting of 29.92 inHg, and RMK AO2 shows the report comes from an automated station that can tell rain from snow.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx6-minus-temps-tf",
        format: "true-false",
        conceptIds: ["metar-temp-altimeter"],
        prompt: "In a METAR, the group M02/M05 means a temperature of 2°C and a dew point of 5°C.",
        answer: false,
        explanation:
          "False. M means minus, so M02/M05 is a temperature of minus 2°C and a dew point of minus 5°C. The dew point is never higher than the temperature.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "flight-categories",
      title: "Flight categories",
      body: [
        "Weather products sort ceiling and visibility into four **flight categories**. **VFR**: ceiling greater than 3,000 ft and visibility greater than 5 SM. **MVFR** (marginal VFR): ceiling 1,000 to 3,000 ft and/or visibility 3 to 5 SM. **IFR**: ceiling 500 to below 1,000 ft and/or visibility 1 to below 3 SM. **LIFR** (low IFR): ceiling below 500 ft and/or visibility below 1 SM.",
        "Check the ceiling and the visibility separately, then use **whichever is worse**. No ceiling at all, with only FEW or SCT clouds or a clear sky, counts as VFR for the ceiling part. Watch the edges: a ceiling of exactly 3,000 ft or a visibility of exactly 5 SM is still MVFR.",
        "The Alder Field report has 6 SM visibility, which alone would be VFR, but its 1,500 ft ceiling makes the report **MVFR**.",
      ],
      callouts: [
        {
          kind: "note",
          title: "Categories are not the rules",
          text: "Flight categories describe the weather. The VFR weather minimums from the Airspace and Airports course still decide where and when VFR flight is legal, and many pilots set personal minimums well above them.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx6-category-scenario",
        format: "scenario",
        conceptIds: ["flight-categories"],
        scenario:
          "Example data, not live weather: METAR KGRC 101853Z 18008KT 2SM BR OVC008 12/11 A2998 RMK AO2. KGRC is fictional Granite City.",
        prompt: "What is the flight category for this report?",
        options: [
          { id: "ifr", text: "IFR" },
          {
            id: "lifr",
            text: "LIFR",
            feedback: "LIFR needs a ceiling below 500 ft or visibility below 1 SM. Here the ceiling is 800 ft and the visibility is 2 SM.",
          },
          {
            id: "mvfr",
            text: "MVFR",
            feedback: "MVFR starts at a 1,000 ft ceiling and 3 SM visibility. Both values here are lower.",
          },
          {
            id: "vfr",
            text: "VFR",
            feedback: "VFR needs a ceiling above 3,000 ft and visibility above 5 SM.",
          },
        ],
        answer: "ifr",
        explanation:
          "The ceiling is OVC008, 800 ft, which is IFR (500 to below 1,000 ft). The visibility is 2 SM, also IFR (1 to below 3 SM). Both point to IFR.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "wx6-p-sky-cover-match",
      format: "match",
      conceptIds: ["metar-weather-sky"],
      prompt: "Match each sky cover code with how much of the sky it covers.",
      pairs: [
        { id: "few", term: "FEW", definition: "More than none, up to 2/8 of the sky" },
        { id: "sct", term: "SCT", definition: "3/8 to 4/8 of the sky" },
        { id: "bkn", term: "BKN", definition: "5/8 to 7/8 of the sky" },
        { id: "ovc", term: "OVC", definition: "The whole sky, 8/8" },
      ],
      explanation:
        "Sky cover is measured in eighths. Only BKN and OVC layers can be a ceiling. FEW and SCT layers never are.",
      difficulty: 2,
    },
    {
      id: "wx6-p-variable-wind",
      format: "multiple-choice",
      conceptIds: ["metar-wind-visibility"],
      prompt: "Example data, not live weather: a fictional report shows 21010KT 180V240. What does this mean?",
      options: [
        { id: "range", text: "Wind from 210 degrees true at 10 knots, varying between 180 and 240 degrees" },
        {
          id: "gust",
          text: "Wind from 180 degrees true at 10 knots, gusting to 240 knots",
          feedback: "Gusts use a G and a speed inside the wind group. The V joins two wind directions.",
        },
        {
          id: "visibility",
          text: "Wind from 210 degrees true at 10 knots, with visibility from 180 to 240 feet",
          feedback: "Visibility is a separate group that ends in SM. 180V240 is a range of wind directions.",
        },
        {
          id: "magnetic",
          text: "Wind from 210 degrees magnetic at 10 knots, varying from 180 to 240 knots",
          feedback: "The numbers on each side of the V are directions in degrees, and written METAR winds are from true north.",
        },
      ],
      answer: "range",
      explanation:
        "21010KT is wind from 210 degrees true at 10 knots. The extra group 180V240 shows the direction is swinging between 180 and 240 degrees, a change of 60 degrees or more with a wind stronger than 6 knots.",
      difficulty: 2,
    },
    {
      id: "wx6-p-altimeter",
      format: "numeric",
      conceptIds: ["metar-temp-altimeter"],
      prompt:
        "Example data, not live weather: a report from fictional Birch Point ends with A3004 RMK AO2. What altimeter setting should you set? Enter inches of mercury.",
      given: [{ label: "Altimeter group", value: "A3004" }],
      answer: 30.04,
      tolerance: 0,
      unit: "inHg",
      explanation:
        "The A group is the altimeter setting in inches of mercury with the decimal point left out. A3004 means 30.04 inHg.",
      difficulty: 1,
    },
    {
      id: "wx6-p-order-groups",
      format: "order",
      conceptIds: ["metar-structure"],
      prompt: "Put these parts of the Alder Field example METAR in the order they appear in the report.",
      items: [
        { id: "station", text: "Station identifier (KALD)" },
        { id: "time", text: "Day and time (151753Z)" },
        { id: "wind", text: "Wind (24012G20KT)" },
        { id: "visibility", text: "Visibility (6SM)" },
        { id: "sky", text: "Sky condition (BKN015)" },
        { id: "temperature", text: "Temperature and dew point (18/16)" },
      ],
      explanation:
        "A METAR always runs in the same order: station, day and time, wind, visibility, weather, sky, temperature and dew point, altimeter setting, then remarks.",
      difficulty: 2,
    },
    {
      id: "wx6-p-lifr-scenario",
      format: "scenario",
      conceptIds: ["flight-categories", "metar-weather-sky"],
      scenario:
        "Example data, not live weather: METAR KBCH 210655Z AUTO 00000KT 1/2SM FG VV002 08/08 A3010 RMK AO2. KBCH is fictional Birch Point.",
      prompt: "Which statement about this report is correct?",
      options: [
        { id: "lifr", text: "LIFR: the ceiling is a 200 ft vertical visibility and the visibility is 1/2 SM" },
        {
          id: "vfr-no-ceiling",
          text: "VFR: there is no ceiling, because VV is not a cloud layer",
          feedback: "When fog hides the whole sky, the vertical visibility counts as the ceiling. A 200 ft ceiling is LIFR.",
        },
        {
          id: "ifr",
          text: "IFR: the visibility is at least 1/2 SM, so it cannot be LIFR",
          feedback: "IFR visibility is 1 to below 3 SM. Anything below 1 SM is LIFR.",
        },
        {
          id: "mvfr-calm",
          text: "MVFR: the calm wind makes the weather only marginal",
          feedback: "Wind does not set the flight category. Ceiling and visibility do.",
        },
      ],
      answer: "lifr",
      explanation:
        "VV002 means fog hides the sky and the vertical visibility into it is only 200 ft, so the ceiling is 200 ft. Both the ceiling (below 500 ft) and the 1/2 SM visibility (below 1 SM) are LIFR. The equal temperature and dew point, 08/08, fit the fog.",
      difficulty: 3,
    },
    {
      id: "wx6-p-category-edge",
      format: "multiple-choice",
      conceptIds: ["flight-categories"],
      prompt: "Example data, not live weather: a fictional report shows 10SM and BKN030. What is the flight category?",
      options: [
        { id: "mvfr", text: "MVFR" },
        {
          id: "vfr",
          text: "VFR",
          feedback: "VFR needs a ceiling greater than 3,000 ft. A ceiling of exactly 3,000 ft is MVFR.",
        },
        {
          id: "ifr",
          text: "IFR",
          feedback: "IFR ceilings are 500 to below 1,000 ft. This ceiling is much higher.",
        },
        {
          id: "lifr",
          text: "LIFR",
          feedback: "LIFR needs a ceiling below 500 ft or visibility below 1 SM.",
        },
      ],
      answer: "mvfr",
      explanation:
        "The visibility, 10 SM, is VFR. The ceiling is BKN030, exactly 3,000 ft, which falls in the MVFR range of 1,000 to 3,000 ft. The worse of the two sets the category, so the report is MVFR.",
      difficulty: 3,
    },
  ],
};

export default lesson;
