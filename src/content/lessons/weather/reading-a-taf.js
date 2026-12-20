import { ACS_PRIVATE, AIM, AWH, PHAK } from "../../references";

const lesson = {
  id: "reading-a-taf",
  subjectId: "weather",
  order: 7,
  title: "Reading a TAF",
  summary:
    "Learn to read a Terminal Aerodrome Forecast: the header, the forecast groups, the change groups, and how to find the worst weather for your flight time.",
  objective:
    "Decode a TAF header and its wind, visibility, weather and sky groups, explain the FM, TEMPO, PROB30, PROB40 and BECMG change groups, and find the worst conditions forecast during a given time window.",
  estimatedMinutes: 10,
  concepts: [
    {
      id: "taf-structure",
      label: "TAF header and forecast groups",
      description:
        "A TAF names the station, the issue time and the valid period, then forecasts wind, visibility, weather and sky with the same codes as a METAR, using P6SM for more than 6 SM.",
    },
    {
      id: "taf-change-groups",
      label: "Change groups",
      description:
        "FM starts a complete new forecast, TEMPO adds likely short spells, PROB30 and PROB40 give a chance of thunderstorms or precipitation, and BECMG marks a gradual change.",
    },
    {
      id: "taf-time-windows",
      label: "Reading TAF times",
      description:
        "TAF times are a day of the month plus a UTC (Z) time: DDHH/DDHH for periods and DDHHMM for FM groups, which tells you which group applies at any moment.",
    },
    {
      id: "taf-planning",
      label: "Planning with a TAF",
      description:
        "For a planned departure or arrival window, collect every group that applies and plan for the worst ceiling, visibility and weather among them.",
    },
  ],
  references: [
    { ...AWH, section: "Chapter 27: Forecasts, Terminal Aerodrome Forecast (TAF)" },
    {
      ...AIM,
      section:
        "Chapter 7, Section 1, 7-1-28: Key to Aerodrome Forecast (TAF) and METAR, and 7-1-29: ICAO Weather Formats (Aerodrome Forecast)",
    },
    { ...PHAK, section: "Chapter 13: Aviation Weather Services, Terminal Aerodrome Forecasts (TAF)" },
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task C: Weather Information (PA.I.C.K2c)" },
  ],
  steps: [
    {
      type: "concept",
      id: "what-is-a-taf",
      title: "What a TAF is",
      body: [
        "A **METAR** tells you the weather an airport just observed. A **Terminal Aerodrome Forecast (TAF)** tells you what forecasters expect at that airport over the next day or so. Together they answer two questions: what is it like now, and what will it be like when I get there?",
        "A TAF covers the area within **5 statute miles (SM)** of the center of the airport's runways. In the United States, National Weather Service (NWS) offices write TAFs for nearly 700 airports. Most TAFs cover **24 hours**, and some big airports get **30 hours**.",
        "Routine TAFs come out **four times a day**, for periods starting at **0000Z, 0600Z, 1200Z and 1800Z**. Like a METAR, a TAF gives times in **Coordinated Universal Time (UTC)**, written with a **Z** and spoken 'Zulu'. This lesson keeps every time in Z.",
        "The good news: a TAF uses the **same weather codes as a METAR**, so most of what you learned there carries straight over.",
      ],
      callouts: [
        {
          kind: "note",
          title: "Example data only",
          text: "Every TAF in this lesson is example data for fictional airports, not live weather. For a real flight, get TAFs from an official briefing (Flight Service, 1-800-WX-BRIEF or 1800wxbrief.com) or from aviationweather.gov.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx7-taf-vs-metar",
        format: "multiple-choice",
        conceptIds: ["taf-structure"],
        prompt: "What is the main difference between a TAF and a METAR?",
        options: [
          { id: "forecast", text: "A TAF forecasts conditions at an airport; a METAR reports what was just observed" },
          {
            id: "region",
            text: "A TAF covers a whole region; a METAR covers a single airport",
            feedback: "A TAF also covers one airport: the area within 5 SM of the center of its runways.",
          },
          {
            id: "codes",
            text: "A TAF uses its own set of codes, different from a METAR's",
            feedback: "TAFs use the same weather codes as METARs, with only a few small differences.",
          },
          {
            id: "daily",
            text: "A TAF comes out once a week; a METAR comes out once a day",
            feedback: "Routine TAFs come out four times a day, and METARs are issued far more often than once a day.",
          },
        ],
        answer: "forecast",
        explanation:
          "A METAR is an observation of the weather now. A TAF is a forecast for the next 24 or 30 hours within 5 SM of the airport. Pilots use both: the METAR for now, the TAF for later.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "taf-header",
      title: "Reading the header",
      body: [
        "Every TAF starts with a header. Here is one for fictional Alder Field: **TAF KALD 151130Z 1512/1612**. **TAF** means a routine forecast. **TAF AMD** means an **amended** forecast, issued when the old one no longer fits the weather. An amended TAF replaces the earlier one as soon as it is issued.",
        "**KALD** is the station. **151130Z** is when the forecast was written. The first two digits are the **day of the month**, then comes the time in hours and minutes. So 151130Z means the 15th at 1130Z. Routine TAFs come out 20 to 40 minutes before they start.",
        "**1512/1612** is the **valid period**, the stretch of time the forecast covers. Each half is a day and an hour: from the 15th at 1200Z to the 16th at 1200Z, which is 24 hours. A period that ends at midnight UTC uses 24 as the hour, so **0900/0924** runs from 0000Z on the 9th to midnight at the end of the 9th.",
      ],
      callouts: [
        {
          kind: "example",
          title: "An amended TAF header",
          text: "Example data, not live weather. TAF AMD KGRC 091450Z 0915/1012 is an amended TAF for fictional Granite City (KGRC). It was written on the 9th at 1450Z and is valid from the 9th at 1500Z to the 10th at 1200Z.",
        },
        {
          kind: "note",
          title: "Watch the day digits",
          text: "A common slip is to read 1512 as the time 1512Z. In a TAF it means the 15th at 1200Z. The first two digits of every TAF time are the day of the month.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx7-valid-hours",
        format: "numeric",
        conceptIds: ["taf-time-windows"],
        prompt:
          "This header is for fictional Granite City (KGRC). How many hours does its valid period cover? Enter a whole number.",
        given: [
          { label: "Header", value: "TAF KGRC 222330Z 2300/2406" },
          { label: "Data", value: "Example, not live weather" },
        ],
        answer: 30,
        tolerance: 0,
        unit: "hours",
        explanation:
          "2300 is the 23rd at 0000Z and 2406 is the 24th at 0600Z. That is 24 hours to the 24th at 0000Z, plus 6 more: 30 hours. Some busy airports get 30-hour TAFs.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "taf-body",
      title: "Wind, visibility, weather and sky",
      body: [
        "After the header comes the forecast, in the same order as a METAR: wind, visibility, weather, then sky. Alder Field's TAF begins **VRB03KT 4SM BR OVC008**.",
        "**Wind** is the direction it blows from, in degrees true, then the speed in knots. **21012G22KT** means from 210° at 12 kt, gusting to 22 kt. **VRB03KT** means variable at 3 kt, and **00000KT** means calm. **Visibility** is in statute miles, and anything above 6 SM is written **P6SM**, meaning 'plus 6', more than 6 SM.",
        "**Weather** uses the METAR codes, such as **-SHRA** (light rain showers), **TSRA** (thunderstorm with rain) and **BR** (mist). When visibility is forecast at 6 SM or less, the TAF says what is causing it.",
        "**Sky** uses FEW, SCT, BKN and OVC, with heights in hundreds of feet above the ground. **VV** means vertical visibility into fog or another obscuration. The **ceiling** is the lowest BKN or OVC layer, or the VV. Two differences from a METAR: a clear sky is always **SKC** (never CLR), and the only cloud type a TAF names is **CB**, cumulonimbus, the thunderstorm cloud.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Decoding the first line",
          text: "Example data, not live weather. At fictional Alder Field, VRB03KT 4SM BR OVC008 means: wind variable at 3 kt, visibility 4 SM in mist, and an overcast layer 800 ft above the ground. That overcast layer is the ceiling, 800 ft.",
        },
        {
          kind: "note",
          title: "Wind shear groups",
          text: "Some TAF lines end with a group like WS020/27045KT. It warns of low-level wind shear, a sudden change in wind speed or direction, from the ground up to 2,000 ft. The wind at 2,000 ft is forecast from 270° at 45 kt.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx7-p6sm-tf",
        format: "true-false",
        conceptIds: ["taf-structure"],
        prompt: "In a TAF, P6SM means the forecast visibility is exactly 6 statute miles.",
        answer: false,
        explanation:
          "False. P6SM means 'plus 6': a forecast visibility of more than 6 SM. Any visibility above 6 SM is written this way in a TAF.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "fm-groups",
      title: "FM: a whole new forecast",
      body: [
        "Weather changes during a day, so a TAF is split into time blocks with **change groups**. The most important is **FM**, short for 'from'. It marks a quick change, usually within an hour, to a new set of conditions, such as when a front passes.",
        "FM is followed by six digits: **day, hour and minutes**. **FM151500** means from the 15th at 1500Z. Each FM group starts on a new line and gives a **complete** forecast: wind, visibility, weather if any, and sky. Everything before it is replaced.",
        "An FM group lasts until the **next FM group** or the **end of the valid period**. So to know the forecast at any moment, find the last FM group that started before that moment. Before the first FM, the opening line applies.",
      ],
      callouts: [
        {
          kind: "example",
          title: "The full example TAF",
          text: "Example data, not live weather. Fictional Alder Field: TAF KALD 151130Z 1512/1612 VRB03KT 4SM BR OVC008 **FM151500** 18008KT P6SM BKN030 **FM152000** 21012G22KT P6SM SCT040 BKN080 **TEMPO 1521/1524** 3SM TSRA BKN030CB **FM160200** 27010KT P6SM SCT050 **PROB30 1606/1610** 3SM -SHRA BKN025",
        },
        {
          kind: "example",
          title: "The same TAF in plain words",
          text: "Until 1500Z on the 15th: mist and an 800 ft overcast ceiling. From 1500Z: more than 6 SM, ceiling 3,000 ft. From 2000Z: gusty southwest wind and higher clouds, with thunderstorms now and then from 2100Z to midnight. From 0200Z on the 16th: west wind, scattered clouds, and a 30 percent chance of light rain showers from 0600Z to 1000Z.",
        },
        {
          kind: "simplified",
          text: "A printed TAF starts each FM and TEMPO group on a new line. Here the lines run together, so the change groups are in bold to help you find them.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx7-fm-meaning",
        format: "multiple-choice",
        conceptIds: ["taf-change-groups", "taf-time-windows"],
        prompt: "In the example TAF, one line begins FM160200. What does it mean?",
        options: [
          { id: "day16", text: "From the 16th at 0200Z, a complete new forecast replaces the earlier lines" },
          {
            id: "day2",
            text: "From 1600Z on the 2nd, a complete new forecast replaces the earlier lines",
            feedback: "The first two digits are the day of the month. So 16 is the day and 0200 is the time.",
          },
          {
            id: "two-hours",
            text: "The conditions that follow last for exactly 2 hours",
            feedback: "FM marks a starting time. The conditions last until the next FM group or the end of the TAF.",
          },
          {
            id: "wind-only",
            text: "From the 16th at 0200Z, only the wind is forecast to change",
            feedback: "An FM group always gives a complete forecast: wind, visibility, weather if any, and sky.",
          },
        ],
        answer: "day16",
        explanation:
          "FM160200 reads day 16, 0200Z. An FM group brings a full new set of conditions that replaces everything before it and lasts until the next FM group or the end of the valid period.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "tempo-prob-becmg",
      title: "TEMPO, PROB30 and BECMG",
      body: [
        "**TEMPO** means temporary. It describes short changes that are likely, with more than a 50 percent chance, but each spell should last **an hour or less**, and all of them together **less than half** of the period. **TEMPO 1521/1524 3SM TSRA BKN030CB** means: between 2100Z and midnight on the 15th, expect thunderstorms now and then, with 3 SM visibility and a 3,000 ft ceiling.",
        "A TEMPO group lists only what changes. Anything it leaves out, such as the wind, stays as the line above says. Between the temporary spells, the main forecast applies.",
        "**PROB30** gives a **30 percent chance** of thunderstorms or precipitation, plus the conditions they would bring. **PROB30 1606/1610 3SM -SHRA BKN025** means a 30 percent chance of light rain showers, 3 SM visibility and a 2,500 ft ceiling between 0600Z and 1000Z on the 16th.",
        "TAFs from the US military and from other countries can also use **PROB40**, a 40 percent chance, and **BECMG**, short for 'becoming'. BECMG marks a **gradual** change that happens at some time inside its period, usually two hours long. **OVC012 BECMG 1614/1616 BKN030** means the 1,200 ft overcast should become broken at 3,000 ft sometime between 1400Z and 1600Z on the 16th. Like TEMPO, BECMG lists only what changes.",
      ],
      callouts: [
        {
          kind: "simplified",
          title: "Who uses which groups",
          text: "TAFs written by the US National Weather Service use FM, TEMPO and PROB30 only. You will mostly see BECMG and PROB40 in military and international TAFs. This lesson also skips a few rare extras that some TAFs add at the end.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx7-match-change-groups",
        format: "match",
        conceptIds: ["taf-change-groups"],
        prompt: "Match each change group with what it tells you.",
        pairs: [
          { id: "fm", term: "FM", definition: "A quick change to a complete new forecast at a set time" },
          { id: "tempo", term: "TEMPO", definition: "Likely short spells, each an hour or less, in under half the period" },
          { id: "prob30", term: "PROB30", definition: "A 30 percent chance of thunderstorms or precipitation" },
          { id: "becmg", term: "BECMG", definition: "A gradual change at some time within the period" },
        ],
        explanation:
          "FM replaces the forecast from a set time. TEMPO adds likely short spells. PROB30 gives a lower chance of thunderstorms or precipitation. BECMG, used in military and international TAFs, marks a gradual change somewhere inside its period.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "worst-in-window",
      title: "Finding the worst conditions in a time window",
      body: [
        "Pilots rarely need the whole TAF. They need a **time window**: around the planned departure time at one airport, and around the planned arrival time at another. Leave a margin on both sides, because flights run late and forecasts can be off by an hour or more.",
        "To find the worst forecast conditions in a window, first check that the window is inside the **valid period**. Next, find the **FM group in effect** when the window starts, plus any FM groups that begin inside it. Then add every **TEMPO, PROB or BECMG** group that overlaps the window. Finally, pick the **lowest ceiling**, the **lowest visibility**, the strongest wind or gust, and any thunderstorms from all of them.",
        "A TEMPO is more likely than not, so a careful pilot plans as if it will happen. A PROB30 is less likely, but a 30 percent chance of thunderstorms is still a real risk. Treat the worst case in your window as the weather you must be ready for, then compare it with the legal minimums and your own, stricter limits.",
        "A TAF is a forecast, not a promise. Before and during a flight, compare it with the latest METARs. If the weather is not doing what the TAF said, expect an amended TAF, and be ready to change your plan.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Arriving around 2130Z",
          text: "Example data, not live weather. You plan to land at fictional Alder Field around 2130Z on the 15th, so you check 2030Z to 2230Z. FM152000 is in effect: more than 6 SM and an 8,000 ft ceiling. But TEMPO 1521/1524 overlaps your window, with 3 SM in thunderstorms and a 3,000 ft ceiling. The TEMPO is the worst case, and thunderstorms near an airport are a serious hazard, so this plan needs a rethink.",
        },
        {
          kind: "simplified",
          text: "Planning for the worst case in your window is a cautious habit many instructors teach, not a rule written in the regulations. Your instructor will help you set your own limits.",
        },
        {
          kind: "safety",
          title: "For real flights",
          text: "Get an official weather briefing from Flight Service (1-800-WX-BRIEF or 1800wxbrief.com) and check aviationweather.gov. Never plan a real flight with the example data in this app.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx7-arrival-worst",
        format: "scenario",
        conceptIds: ["taf-planning"],
        scenario:
          "Example data, not live weather. Jordan plans to land at fictional Alder Field (KALD) between 2100Z and 2200Z on the 15th. The TAF reads: TAF KALD 151130Z 1512/1612 VRB03KT 4SM BR OVC008 **FM151500** 18008KT P6SM BKN030 **FM152000** 21012G22KT P6SM SCT040 BKN080 **TEMPO 1521/1524** 3SM TSRA BKN030CB **FM160200** 27010KT P6SM SCT050 **PROB30 1606/1610** 3SM -SHRA BKN025",
        prompt: "What are the worst conditions forecast for Jordan's arrival window?",
        options: [
          { id: "tempo", text: "3 SM in thunderstorms with a 3,000 ft ceiling, from the TEMPO group" },
          {
            id: "fm-only",
            text: "More than 6 SM with an 8,000 ft ceiling, from the FM152000 line",
            feedback: "That is the main forecast, but TEMPO 1521/1524 overlaps the window. TEMPO spells are likely, so they count.",
          },
          {
            id: "opening",
            text: "4 SM in mist with an 800 ft ceiling, from the opening line",
            feedback: "FM151500 replaced the opening line at 1500Z. It no longer applies at 2100Z.",
          },
          {
            id: "prob",
            text: "3 SM in light rain showers with a 2,500 ft ceiling, from PROB30",
            feedback: "PROB30 1606/1610 is on the 16th, from 0600Z to 1000Z, long after Jordan lands.",
          },
        ],
        answer: "tempo",
        explanation:
          "FM152000 is in effect for the whole window, but TEMPO 1521/1524 overlaps it with likely spells of 3 SM in thunderstorms and a 3,000 ft ceiling. That is the worst case Jordan must plan for.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "wx7-p-order-window",
      format: "order",
      conceptIds: ["taf-planning", "taf-time-windows"],
      prompt: "Put these steps for finding the worst conditions in a time window in order, from first to last.",
      items: [
        { id: "valid", text: "Check that your time window falls inside the TAF's valid period" },
        { id: "fm-in-effect", text: "Find the FM group, or the opening line, in effect when the window starts" },
        { id: "overlaps", text: "Add later FM groups and every TEMPO, PROB or BECMG group that overlaps the window" },
        { id: "worst", text: "Pick the lowest ceiling, lowest visibility and strongest wind from those groups" },
        { id: "compare", text: "Compare that worst case with the legal minimums and your own limits" },
      ],
      explanation:
        "A forecast outside the valid period tells you nothing, so check that first. Then gather every group that touches your window, take the worst values from them, and only then judge whether they are good enough.",
      difficulty: 2,
    },
    {
      id: "wx7-p-lowest-ceiling",
      format: "numeric",
      conceptIds: ["taf-time-windows"],
      prompt:
        "Using this TAF for fictional Alder Field, what is the lowest ceiling forecast between 1400Z and 1600Z on the 15th? Enter feet above the ground.",
      given: [
        { label: "Opening line", value: "TAF KALD 151130Z 1512/1612 VRB03KT 4SM BR OVC008" },
        { label: "Line 2", value: "FM151500 18008KT P6SM BKN030" },
        { label: "Line 3", value: "FM152000 21012G22KT P6SM SCT040 BKN080" },
        { label: "Data", value: "Example, not live weather" },
      ],
      answer: 800,
      tolerance: 0,
      unit: "ft AGL",
      explanation:
        "From 1400Z to 1500Z the opening line applies: OVC008, an 800 ft ceiling. At 1500Z, FM151500 raises it to BKN030, 3,000 ft. The lowest ceiling in the window is 800 ft.",
      difficulty: 3,
    },
    {
      id: "wx7-p-match-codes",
      format: "match",
      conceptIds: ["taf-structure"],
      prompt: "Match each TAF code with its meaning.",
      pairs: [
        { id: "p6sm", term: "P6SM", definition: "Visibility more than 6 statute miles" },
        { id: "skc", term: "SKC", definition: "Sky clear, no clouds forecast" },
        { id: "vrb", term: "VRB03KT", definition: "Wind variable in direction at 3 knots" },
        { id: "ovc008", term: "OVC008", definition: "Overcast at 800 ft above the ground" },
        { id: "cb", term: "BKN030CB", definition: "Broken cumulonimbus clouds at 3,000 ft" },
      ],
      explanation:
        "Cloud heights are in hundreds of feet above the ground, so OVC008 is 800 ft and BKN030 is 3,000 ft. CB, cumulonimbus, is the only cloud type a TAF names, and SKC is the TAF's code for a clear sky.",
      difficulty: 1,
    },
    {
      id: "wx7-p-becmg",
      format: "scenario",
      conceptIds: ["taf-change-groups"],
      scenario:
        "Example data, not live weather. Lee is reading a practice TAF in the international format, which uses BECMG. One part says: OVC012 BECMG 1614/1616 BKN030.",
      prompt: "When does this forecast say the ceiling will rise to 3,000 ft?",
      options: [
        { id: "sometime", text: "Gradually, at some time between 1400Z and 1600Z on the 16th" },
        {
          id: "exactly",
          text: "Suddenly, at exactly 1400Z on the 16th",
          feedback: "A sudden change at a set time is what FM describes. BECMG gives a period, and the change happens somewhere inside it.",
        },
        {
          id: "brief",
          text: "Only briefly, for under an hour at a time",
          feedback: "Short spells are TEMPO. BECMG describes a lasting, gradual change.",
        },
        {
          id: "chance",
          text: "Possibly, with about a 30 percent chance",
          feedback: "Chances come from PROB30 or PROB40 groups. BECMG is an expected change.",
        },
      ],
      answer: "sometime",
      explanation:
        "BECMG 1614/1616 means a gradual change at an unspecified time between 1400Z and 1600Z on the 16th. Here the 1,200 ft overcast becomes broken at 3,000 ft. BECMG lists only what changes.",
      difficulty: 2,
    },
    {
      id: "wx7-p-amd-tf",
      format: "true-false",
      conceptIds: ["taf-structure"],
      prompt: "An amended TAF (TAF AMD) replaces the earlier TAF as soon as it is issued, even before the start of its valid period.",
      answer: true,
      explanation:
        "True. An amended TAF cancels and replaces the previous one right away. Forecasters issue it when the old TAF no longer fits the weather, so you should not keep using the old one.",
      difficulty: 2,
    },
    {
      id: "wx7-p-departure-visibility",
      format: "numeric",
      conceptIds: ["taf-planning"],
      prompt:
        "You plan to depart fictional Alder Field between 0500Z and 0900Z on the 16th. Counting every group in these lines, what is the lowest visibility forecast in your window? Enter statute miles.",
      given: [
        { label: "Line 3", value: "FM152000 21012G22KT P6SM SCT040 BKN080" },
        { label: "Line 4", value: "TEMPO 1521/1524 3SM TSRA BKN030CB" },
        { label: "Line 5", value: "FM160200 27010KT P6SM SCT050 PROB30 1606/1610 3SM -SHRA BKN025" },
        { label: "Data", value: "Example, not live weather" },
      ],
      answer: 3,
      tolerance: 0,
      unit: "SM",
      explanation:
        "FM160200 covers the whole window with more than 6 SM. But PROB30 1606/1610 overlaps it, with a 30 percent chance of 3 SM in light rain showers, so the worst case is 3 SM. The TEMPO thunderstorms ended at midnight on the 15th.",
      difficulty: 3,
    },
  ],
};

export default lesson;
