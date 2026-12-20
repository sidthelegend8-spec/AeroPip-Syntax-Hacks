import { ACS_PRIVATE, AIM, AWH, PHAK, cfr14 } from "../../references";

const lesson = {
  id: "charts-advisories-briefings",
  subjectId: "weather",
  order: 8,
  title: "Charts, Advisories and Briefings",
  summary:
    "Read a surface analysis chart, see what prog charts forecast, tell AIRMETs from SIGMETs, decode a PIREP, and know where an official weather briefing comes from.",
  objective:
    "Read highs, lows, isobars and fronts on a surface analysis chart, describe what prognostic charts show, tell AIRMET Sierra, Tango and Zulu from SIGMETs and Convective SIGMETs, read the main fields of a routine or urgent PIREP, and choose the right Flight Service briefing while explaining why 14 CFR 91.103 makes weather part of preflight action.",
  estimatedMinutes: 11,
  concepts: [
    {
      id: "surface-analysis",
      label: "Surface analysis charts",
      description:
        "A map of current surface weather showing highs, lows, isobars and fronts. Tight isobars mean strong wind, and front symbols point the way the front moves.",
    },
    {
      id: "prog-charts",
      label: "Prognostic charts",
      description:
        "Forecast maps for set future times: surface progs show highs, lows, fronts and precipitation, and low-level significant weather progs show IFR and MVFR areas, turbulence and freezing levels.",
    },
    {
      id: "airmets-sigmets",
      label: "AIRMETs and SIGMETs",
      description:
        "AIRMET Sierra, Tango and Zulu warn of moderate hazards, especially for VFR pilots. SIGMETs and Convective SIGMETs warn of severe weather that is hazardous to all aircraft.",
    },
    {
      id: "pireps",
      label: "Pilot weather reports",
      description:
        "PIREPs are reports from pilots in flight, marked UA for routine or UUA for urgent, with location, time, altitude, aircraft type and the weather found. Heights are in feet MSL.",
    },
    {
      id: "weather-briefings",
      label: "Official weather briefings",
      description:
        "Flight Service gives standard, abbreviated and outlook briefings, and 14 CFR 91.103 requires pilots to become familiar with all available information, including weather, before a flight.",
    },
  ],
  references: [
    { ...AWH, section: "Chapter 25: Analysis, 25.2 Weather Charts and Surface Analysis Chart" },
    { ...AWH, section: "Chapter 27: Forecasts, Low-Level Significant Weather (SIGWX) Charts and Short-Range Surface Prognostic Charts" },
    { ...AWH, section: "Chapter 26: Advisories, 26.2 SIGMET (including Convective SIGMET) and 26.3 AIRMET" },
    { ...AWH, section: "Chapter 24: Observations, 24.5.1 Pilot Weather Reports (PIREP)" },
    { ...AWH, section: "Chapter 10: Wind, Pressure Gradient Force, and Chapter 12: Frictional Effects" },
    {
      ...AIM,
      section:
        "Chapter 7, Section 1: 7-1-2 FAA Weather Services, 7-1-5 Preflight Briefing, 7-1-6 Inflight Aviation Weather Advisories, 7-1-7 Categorical Ceiling and Visibility Conditions, 7-1-18 PIREPs",
    },
    { ...PHAK, section: "Chapter 12: Weather Theory (wind patterns, isobars, fronts) and Chapter 13: Aviation Weather Services (weather charts)" },
    {
      title: "Surface Fronts and Boundaries (Product Legends)",
      docId: "NOAA Weather Prediction Center",
      section: "Cold, warm and occluded front symbols",
      url: "https://www.wpc.ncep.noaa.gov/html/fntcodes2.shtml",
    },
    cfr14("91.103", "Preflight action"),
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task C: Weather Information (PA.I.C.K1, K2a, K2b, K2g)" },
  ],
  steps: [
    {
      type: "concept",
      id: "surface-analysis-chart",
      title: "The surface analysis chart",
      body: [
        "A **surface analysis chart** is a weather map of what is happening now, near the ground. Forecasters plot reports from weather stations, then draw the patterns. The National Weather Service issues a new one every 3 hours, valid at 00Z, 03Z, 06Z and so on.",
        "**Isobars** are lines joining places with the same sea level pressure, labeled in millibars (mb). On NWS charts they are drawn every 4 mb. Where isobars are packed close together, pressure changes quickly over a short distance and the **wind is strong**. Widely spaced isobars mean lighter wind.",
        "An **H** marks a **high-pressure** center and an **L** a **low-pressure** center. In the Northern Hemisphere, surface wind spirals **clockwise and outward** around a high and **counterclockwise and inward** around a low. Air sinks in a high, which usually means fair weather. Air rises in a low, which favors clouds and precipitation.",
        "A **front** is the boundary between two air masses. A **cold front** is drawn as a blue line with **triangles**, and a **warm front** as a red line with **half circles**. The symbols sit on the side the front is moving toward. A **stationary front** mixes red and blue, and an **occluded front** is purple with both shapes.",
      ],
      visual: {
        name: "surface-analysis",
        props: { showLabels: true, showWind: true },
        alt: "Example surface weather map of a fictional area, labeled 'Example data, not live weather': a high-pressure center and a low-pressure center ringed by curved isobars, a cold front with triangles and a warm front with half circles running from the low, and small arrows showing wind clockwise and outward around the high and counterclockwise and inward around the low.",
      },
      callouts: [
        {
          kind: "example",
          title: "Using the wind pattern",
          text: "Example data, not live weather. Planning a flight from west to east? The wind circulation gives you a tailwind along the northern side of a high or the southern side of a low. Flying back west, the southern side of the high or the northern side of the low is better.",
        },
        {
          kind: "simplified",
          title: "About our map",
          text: "This map is a fictional teaching drawing in the app's own colors. Its cold front is sky blue and its warm front red, close to real charts. Real surface analyses also show troughs, ridges, station plots and more.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx8-identify-cold-front",
        format: "identify",
        conceptIds: ["surface-analysis"],
        prompt: "The labels on this example surface analysis are hidden. Select the cold front.",
        visual: {
          name: "surface-analysis",
          props: { showLabels: false, showWind: true },
          alt: "Example surface weather map with the labels hidden: two pressure centers, curved isobars and two fronts drawn with different symbols. Each feature can be selected.",
        },
        answer: "cold-front",
        explanation:
          "A cold front is the line with triangles, drawn in blue on real charts. The triangles point the way the front is moving. A warm front uses half circles instead.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "prog-charts",
      title: "Prognostic charts: the forecast maps",
      body: [
        "A surface analysis shows the weather now. A **prognostic chart**, or **prog chart**, shows the weather forecasters expect later. Each one is a snapshot of a single future time, called its **valid time**.",
        "**Surface prog charts** show where highs, lows, fronts and areas of rain, snow or thunderstorms are expected, using the same symbols as the surface analysis. Comparing charts for different valid times shows how weather systems should move.",
        "**Low-level significant weather (SIGWX) prog charts** cover the surface up to FL240, about 24,000 ft, for 12 and 24 hours ahead. They outline areas of **IFR** and **marginal VFR (MVFR)** conditions, moderate or greater turbulence, and **freezing levels**. They do not show icing.",
      ],
      callouts: [
        {
          kind: "note",
          title: "Flight categories",
          text: "LIFR: ceiling below 500 ft and/or visibility below 1 SM. IFR: ceiling 500 to below 1,000 ft and/or visibility 1 to below 3 SM. MVFR: ceiling 1,000 to 3,000 ft and/or visibility 3 to 5 SM. VFR: ceiling above 3,000 ft and visibility above 5 SM.",
        },
        {
          kind: "simplified",
          text: "Charts are big-picture tools for the start of planning. For the details at your own airports, use TAFs and the latest METARs.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx8-prog-chart-shows",
        format: "multiple-choice",
        conceptIds: ["prog-charts"],
        prompt: "What does a surface prognostic (prog) chart show?",
        options: [
          { id: "forecast", text: "Where highs, lows, fronts and precipitation are expected at a future time" },
          {
            id: "now",
            text: "The weather each station is observing right now",
            feedback: "That is the surface analysis chart. A prog chart is a forecast for a future valid time.",
          },
          {
            id: "pireps",
            text: "Turbulence and icing that pilots have reported in flight",
            feedback: "Reports from pilots are PIREPs, not prog charts.",
          },
          {
            id: "one-airport",
            text: "The hour-by-hour forecast for a single airport",
            feedback: "A forecast for one airport is a TAF. Prog charts cover a whole region.",
          },
        ],
        answer: "forecast",
        explanation:
          "Prog charts are forecast maps. Each shows a snapshot of where pressure systems, fronts and precipitation are expected at its valid time.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "airmets",
      title: "AIRMETs: Sierra, Tango and Zulu",
      body: [
        "Charts show the big picture. **In-flight weather advisories** warn of specific hazards along your way. An **AIRMET** describes weather that may be hazardous to any pilot, but especially to **VFR pilots** and light airplanes. Its hazards are less intense than those that need a SIGMET.",
        "AIRMETs come in three kinds. **Sierra**: IFR conditions (ceiling below 1,000 ft and/or visibility below 3 SM) and widespread mountain obscuration. **Tango**: moderate turbulence, sustained surface winds over 30 kt, and low-level wind shear. **Zulu**: moderate icing and freezing levels.",
        "Over the lower 48 states, AIRMETs are drawn on maps, often called **graphical AIRMETs** or **G-AIRMETs**. Each is a set of snapshots no more than 3 hours apart, reaching up to 12 hours ahead, and they are reissued every 6 hours. You can see them on aviationweather.gov, on 1800wxbrief.com, and in cockpits that receive FIS-B weather.",
      ],
      callouts: [
        {
          kind: "note",
          title: "Between the snapshots",
          text: "If one G-AIRMET snapshot shows no hazard and the next one does, assume the hazard could start right after the first snapshot, unless a start time is given.",
        },
        {
          kind: "example",
          title: "AIRMET Sierra on the route",
          text: "Example data, not live weather. A briefing mentions AIRMET Sierra for IFR around fictional Birch Point until 1800Z. For a VFR pilot, that means ceilings below 1,000 ft or visibility below 3 SM are expected there, which is no place to fly VFR.",
        },
      ],
    },
    {
      type: "concept",
      id: "sigmets",
      title: "SIGMETs and Convective SIGMETs",
      body: [
        "A **SIGMET** (significant meteorological information) warns of weather hazardous to **all** aircraft, even airliners. Over the lower 48 states it is issued for **severe or extreme turbulence**, **severe icing**, **widespread dust storms or sandstorms**, and **volcanic ash**, none of them tied to thunderstorms. A SIGMET is usually valid for up to 4 hours.",
        "Thunderstorms get their own product, the **Convective SIGMET**. It is issued for severe thunderstorms (surface winds of 50 kt or more, hail 3/4 inch or larger, or tornadoes), embedded thunderstorms, lines of thunderstorms, and large areas of heavy thunderstorm rain. Convective SIGMETs come out every hour at 55 minutes past. Each is valid for up to 2 hours, but the next hourly issuance replaces it, so always use the newest one.",
        "Every Convective SIGMET **implies severe or greater turbulence, severe icing and low-level wind shear**, even when the text does not say so. For a pilot in a small airplane, a SIGMET or Convective SIGMET on the route means the plan must change.",
      ],
      callouts: [
        {
          kind: "example",
          title: "A Convective SIGMET",
          text: "Example data, not live weather. CONVECTIVE SIGMET 12C, VALID UNTIL 2055Z, describes an area of thunderstorms near fictional Cedar Valley, moving from 240° at 25 kt, with tops above FL450. The storms reach above 45,000 ft, far higher than any trainer can climb.",
        },
        {
          kind: "simplified",
          text: "There is one more advisory, the Center Weather Advisory (CWA), a short-notice warning from forecasters at air traffic control centers. Alaska, Hawaii and ocean areas use slightly different rules. This lesson covers the lower 48 states.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx8-match-advisories",
        format: "match",
        conceptIds: ["airmets-sigmets"],
        prompt: "Match each advisory with the hazards it covers.",
        pairs: [
          { id: "sierra", term: "AIRMET Sierra", definition: "IFR conditions and widespread mountain obscuration" },
          { id: "tango", term: "AIRMET Tango", definition: "Moderate turbulence, strong surface winds, low-level wind shear" },
          { id: "zulu", term: "AIRMET Zulu", definition: "Moderate icing and freezing levels" },
          { id: "sigmet", term: "SIGMET", definition: "Severe icing, severe turbulence, dust storms or volcanic ash" },
          { id: "convective", term: "Convective SIGMET", definition: "Severe or embedded thunderstorms and lines of storms" },
        ],
        explanation:
          "AIRMETs cover moderate hazards: Sierra for IFR and hidden mountains, Tango for turbulence and wind, Zulu for icing. SIGMETs cover severe hazards not caused by thunderstorms, and Convective SIGMETs cover thunderstorms.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "pireps",
      title: "PIREPs: reports from pilots",
      body: [
        "A **pilot weather report (PIREP)** describes what a pilot actually found in the air, such as cloud tops, turbulence, icing or visibility. It is often the best evidence of conditions aloft. Pilots give PIREPs by radio to Flight Service or air traffic control, and anyone can read them during preflight planning.",
        "**UA** marks a **routine** PIREP. **UUA** marks an **urgent** one, for hazards such as a tornado or funnel cloud, severe turbulence, severe icing, hail, low-level wind shear or volcanic ash.",
        "Then come fields that start with a slash: **/OV** location, **/TM** time in UTC, **/FL** altitude, **/TP** aircraft type, then what was found: **/SK** sky, **/WX** weather and flight visibility, **/TA** temperature in °C, **/TB** turbulence, **/IC** icing and **/RM** remarks. Every PIREP has a location, time, altitude and aircraft type, plus at least one weather field.",
        "Watch the units. PIREP altitudes and cloud heights are in feet **above mean sea level (MSL)**, while METAR and TAF cloud heights are above the ground. A location such as **KALD090015** means 15 NM from Alder Field on a bearing of 090°.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Decoding a PIREP",
          text: "Example data, not live weather. KALD UA /OV KALD090015/TM 1830/FL055/TP C172/SK BKN035-TOP050/TA 08/TB LGT means: a routine PIREP, 15 NM east of fictional Alder Field, at 1830Z, at 5,500 ft MSL, from a Cessna 172. Broken clouds with bases at 3,500 ft MSL and tops at 5,000 ft MSL, temperature 8°C, light turbulence.",
        },
        {
          kind: "note",
          title: "Share what you see",
          text: "Pilots are asked to report good weather as well as bad. A PIREP that says a forecast hazard was not there helps forecasters too.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx8-pirep-tops",
        format: "numeric",
        conceptIds: ["pireps"],
        prompt: "According to this PIREP near fictional Birch Point, at what altitude are the cloud tops? Enter feet MSL.",
        given: [
          { label: "PIREP", value: "KBCH UA /OV KBCH270010/TM 2115/FL075/TP PA28/SK OVC030-TOP058/TA M04/TB LGT" },
          { label: "Data", value: "Example, not live weather" },
        ],
        answer: 5800,
        tolerance: 0,
        unit: "ft MSL",
        explanation:
          "In /SK OVC030-TOP058, the overcast layer has its base at 3,000 ft MSL and its top at 5,800 ft MSL. PIREP heights are in hundreds of feet above mean sea level, so TOP058 is 5,800 ft MSL.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "briefings",
      title: "Getting an official briefing",
      body: [
        "**14 CFR 91.103** says that before every flight, the pilot in command must become familiar with **all available information** about that flight. For any IFR flight, and any flight not in the vicinity of an airport, that must include **weather reports and forecasts**, fuel requirements, **alternatives** if the flight cannot be completed as planned, and any known traffic delays.",
        "The FAA's **Flight Service** gives official weather briefings by phone at **1-800-WX-BRIEF** and online at **1800wxbrief.com**. Its briefers are certified by the FAA. They don't make their own forecasts, but they explain the official reports and forecasts for your route. You can also brief yourself online, and many pilots do that first.",
        "Ask for the type of briefing you need. A **standard briefing** is the full picture, for when you have had no earlier briefing. An **abbreviated briefing** updates an earlier one or answers one or two specific questions. An **outlook briefing** is for a departure **6 or more hours** away and is for planning only.",
        "A standard briefing starts with **adverse conditions**, the hazards that might make you change or cancel the flight. If the briefer says **'VFR flight not recommended'**, that is advice, not a ban. The final decision belongs to the pilot, and for a new pilot it is a very strong reason to stay on the ground.",
      ],
      callouts: [
        {
          kind: "note",
          title: "The standard briefing, in order",
          text: "Adverse conditions, VFR flight not recommended (if it applies), synopsis, current conditions, en route forecast, destination forecast, winds aloft, NOTAMs, then ATC delays. The first three may be combined in any order.",
        },
        {
          kind: "safety",
          title: "For real flights",
          text: "Everything in this lesson is example data for fictional places. Before a real flight, get an official briefing from Flight Service (1-800-WX-BRIEF or 1800wxbrief.com) and check aviationweather.gov.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx8-91-103-tf",
        format: "true-false",
        conceptIds: ["weather-briefings"],
        prompt:
          "Under 14 CFR 91.103, a pilot planning a VFR flight from one airport to another must become familiar with weather reports and forecasts before the flight.",
        answer: true,
        explanation:
          "True. 91.103 requires the pilot in command to become familiar with all available information before a flight. For any flight not in the vicinity of an airport, that must include weather reports and forecasts, fuel requirements, alternatives and known traffic delays.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "wx8-outlook-briefing",
        format: "scenario",
        conceptIds: ["weather-briefings"],
        scenario:
          "Example data, not live weather. It is 1900Z on Friday. Priya plans a VFR flight from fictional Fairhaven (KFHV) to fictional Dunmore Regional on Saturday at 1500Z, 20 hours from now. Tonight she wants to know whether the trip looks reasonable.",
        prompt: "Which briefing plan fits best?",
        options: [
          { id: "outlook-then-update", text: "An outlook briefing tonight, then an updated briefing shortly before she leaves" },
          {
            id: "standard-only",
            text: "A standard briefing tonight, with no need for another before she leaves",
            feedback: "Weather can change a lot in 20 hours. She needs current information shortly before departure.",
          },
          {
            id: "abbreviated",
            text: "An abbreviated briefing tonight, since it is her very first briefing",
            feedback: "An abbreviated briefing updates an earlier briefing or covers one or two items. Priya has had no earlier briefing.",
          },
          {
            id: "metar-only",
            text: "No briefing at all, just a look at the Fairhaven METAR before takeoff",
            feedback: "A METAR covers one airport, right now. She must know the reports and forecasts for the whole flight.",
          },
        ],
        answer: "outlook-then-update",
        explanation:
          "An outlook briefing suits a departure 6 or more hours away and is for planning only. Before she leaves, Priya should get a standard or abbreviated briefing for the current conditions, updated forecasts, winds aloft and NOTAMs.",
        difficulty: 2,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "wx8-p-identify-low",
      format: "identify",
      conceptIds: ["surface-analysis"],
      prompt: "The labels on this example surface analysis are hidden. Select the pressure center where surface winds spiral counterclockwise and inward.",
      visual: {
        name: "surface-analysis",
        props: { showLabels: false, showWind: true },
        alt: "Example surface weather map with the labels hidden: two pressure centers with wind arrows, curved isobars and two fronts. Each feature can be selected.",
      },
      answer: "low",
      explanation:
        "In the Northern Hemisphere, surface wind spirals counterclockwise and inward into a low and clockwise and outward from a high. The low is marked L.",
      difficulty: 2,
    },
    {
      id: "wx8-p-tight-isobars",
      format: "multiple-choice",
      conceptIds: ["surface-analysis"],
      prompt: "On a surface analysis chart, the isobars over one area are packed tightly together. What does that tell you?",
      options: [
        { id: "strong", text: "Strong wind, because the pressure changes quickly over a short distance" },
        {
          id: "calm",
          text: "Calm wind, because the pressure is nearly the same everywhere",
          feedback: "That describes widely spaced isobars. Tight spacing means a big pressure change in a short distance.",
        },
        {
          id: "clear",
          text: "Clear skies, because isobars only bunch up around highs",
          feedback: "Isobar spacing is about wind speed. Tight isobars can surround a high or a low.",
        },
        {
          id: "rain",
          text: "Heavy rain, because each isobar marks a band of precipitation",
          feedback: "Isobars join places with equal pressure. They do not mark precipitation.",
        },
      ],
      answer: "strong",
      explanation:
        "Closely spaced isobars mean a strong pressure gradient and strong wind. Widely spaced isobars mean lighter wind.",
      difficulty: 2,
    },
    {
      id: "wx8-p-convective-implies",
      format: "scenario",
      conceptIds: ["airmets-sigmets"],
      scenario:
        "Example data, not live weather. Before a flight near fictional Cedar Valley, Alex reads a Convective SIGMET: AREA TS MOV FROM 26025KT. TOPS ABV FL450. A friend says that since it says nothing about turbulence or icing, a small airplane could cut across the edge of the area.",
      prompt: "What is wrong with the friend's reasoning?",
      options: [
        { id: "implied", text: "Every Convective SIGMET implies severe turbulence, severe icing and low-level wind shear" },
        {
          id: "jets-only",
          text: "Nothing, because the storms only matter to aircraft above FL450",
          feedback: "TOPS ABV FL450 means the storm tops are above 45,000 ft. The hazards reach from the ground up.",
        },
        {
          id: "short",
          text: "Nothing, because a Convective SIGMET is only valid for 15 minutes",
          feedback: "A Convective SIGMET is valid for 2 hours or until the next hourly issuance replaces it.",
        },
        {
          id: "tango",
          text: "Only that AIRMET Tango is the sole source for turbulence",
          feedback: "AIRMET Tango covers moderate turbulence. A Convective SIGMET already implies severe turbulence.",
        },
      ],
      answer: "implied",
      explanation:
        "Any Convective SIGMET implies severe or greater turbulence, severe icing and low-level wind shear, whether or not the text mentions them. The safe plan keeps well clear of the area.",
      difficulty: 3,
    },
    {
      id: "wx8-p-uua",
      format: "multiple-choice",
      conceptIds: ["pireps"],
      prompt: "A PIREP begins KALD UUA. What does UUA tell you?",
      options: [
        { id: "urgent", text: "It is an urgent PIREP about a hazard such as severe turbulence or icing" },
        {
          id: "routine",
          text: "It is a routine PIREP with nothing unusual to report",
          feedback: "Routine PIREPs are marked UA. UUA marks an urgent one.",
        },
        {
          id: "unverified",
          text: "It is a report that no forecaster has checked yet",
          feedback: "UUA does not mean unverified. It marks reports of urgent hazards.",
        },
        {
          id: "update",
          text: "It is an update to an earlier PIREP from the same pilot",
          feedback: "UUA is not an update code. It marks an urgent report.",
        },
      ],
      answer: "urgent",
      explanation:
        "UUA marks an urgent PIREP: tornadoes or funnel clouds, severe or extreme turbulence, severe icing, hail, low-level wind shear, volcanic ash or another serious hazard. Routine reports use UA.",
      difficulty: 1,
    },
    {
      id: "wx8-p-order-briefing",
      format: "order",
      conceptIds: ["weather-briefings"],
      prompt: "Put these parts of a standard Flight Service briefing in the order the briefer gives them.",
      items: [
        { id: "adverse", text: "Adverse conditions" },
        { id: "current", text: "Current conditions" },
        { id: "enroute", text: "En route forecast" },
        { id: "destination", text: "Destination forecast" },
        { id: "winds", text: "Winds aloft" },
        { id: "notams", text: "NOTAMs" },
      ],
      explanation:
        "Adverse conditions come first, so the biggest hazards are heard early. Then current conditions, the en route forecast, the destination forecast, winds aloft and NOTAMs, followed by any ATC delays.",
      difficulty: 2,
    },
    {
      id: "wx8-p-sigwx-ifr",
      format: "scenario",
      conceptIds: ["prog-charts"],
      scenario:
        "Example data, not live weather. Sam is planning a VFR flight tomorrow afternoon to fictional Eagle Lake. The 24-hour low-level significant weather prog chart, valid tomorrow at 1800Z, shows Eagle Lake inside an area outlined as IFR.",
      prompt: "What should Sam take from this?",
      options: [
        { id: "ifr-forecast", text: "IFR is forecast there around 1800Z, so he should study the TAF and be ready to change plans" },
        {
          id: "observed",
          text: "Pilots are reporting IFR at Eagle Lake right now, so it will pass by tomorrow",
          feedback: "A prog chart is a forecast for its valid time, not a report of what is happening now.",
        },
        {
          id: "icing",
          text: "Icing is forecast there, so he only needs to check the freezing level",
          feedback: "The IFR outline is about ceilings and visibility. Low-level SIGWX charts do not show icing; AIRMET Zulu does.",
        },
        {
          id: "high-only",
          text: "Nothing that affects him, since the chart only covers flights above FL240",
          feedback: "The low-level chart covers the surface up to FL240, which includes Sam's flight.",
        },
      ],
      answer: "ifr-forecast",
      explanation:
        "An IFR area means a ceiling below 1,000 ft and/or visibility below 3 SM is forecast at the valid time. Sam should check the Eagle Lake TAF and the latest reports, and plan to delay or pick another destination if it holds.",
      difficulty: 3,
    },
  ],
};

export default lesson;
