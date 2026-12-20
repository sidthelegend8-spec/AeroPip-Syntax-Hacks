import { ACS_PRIVATE, AIM, AWH, CFR_91_151, PHAK, cfr14 } from "../../references";

const lesson = {
  id: "weather-go-no-go",
  subjectId: "weather",
  order: 9,
  title: "Go or No-Go: Weather Practice",
  summary:
    "Put it all together: use an example METAR, TAF and advisories to decide whether a fictional flight should go, delay or cancel, and plan a way out.",
  objective:
    "Follow a step-by-step weather decision for a fictional VFR flight, compare the worst forecast conditions with the legal VFR minimums and with stricter personal minimums, decide to go, delay or cancel, and plan an alternate airport and an exit.",
  estimatedMinutes: 11,
  concepts: [
    {
      id: "weather-decision-steps",
      label: "Weather decision steps",
      description:
        "Brief, find the worst conditions in each time window, compare them with the legal minimums and your personal minimums, then decide to go, delay or cancel, with a backup plan.",
    },
    {
      id: "personal-minimums",
      label: "Personal minimums",
      description:
        "Your own weather limits, stricter than the legal ones, set on the ground ahead of time and kept on the day of the flight.",
    },
    {
      id: "alternate-plans",
      label: "Alternates and exits",
      description:
        "An alternate airport with good weather and the fuel to reach it, plus a decision point en route where you choose to continue, turn back or divert.",
    },
  ],
  references: [
    { ...PHAK, section: "Chapter 2: Aeronautical Decision-Making (PAVE checklist, personal minimums, operational pitfalls)" },
    cfr14("91.103", "Preflight action"),
    cfr14("91.155", "Basic VFR weather minimums"),
    CFR_91_151,
    {
      ...AIM,
      section: "Chapter 7, Section 1: 7-1-5 Preflight Briefing and 7-1-7 Categorical Ceiling and Visibility Conditions",
    },
    { ...AWH, section: "Chapter 27: Forecasts, Terminal Aerodrome Forecast (TAF); Chapter 26: Advisories; 22.8.2 Thunderstorm Avoidance Guidance" },
    {
      ...ACS_PRIVATE,
      section:
        "Area of Operation I: Preflight Preparation, Task C: Weather Information (PA.I.C.R1 go/no-go and continue/divert decisions, PA.I.C.R1b personal weather minimums, PA.I.C.S3)",
    },
  ],
  steps: [
    {
      type: "concept",
      id: "jordans-flight",
      title: "Jordan's flight and the six steps",
      body: [
        "In this practice lesson you help **Jordan**, a new private pilot, decide about a day VFR flight in the fictional training area: **Alder Field (KALD)** to **Fairhaven (KFHV)**, about 80 NM north, in the example trainer. Jordan plans to leave at 1500Z and land at about 1550Z.",
        "A good weather decision follows the same steps every time. **1.** Get an official briefing: reports, forecasts and advisories. **2.** Find the **worst conditions** in each time window: departure, en route and arrival. **3.** Compare them with the **legal VFR minimums**. **4.** Compare them with your **personal minimums**. **5.** Decide: **go, delay or cancel**. **6.** If you go, plan an **alternate** and an **exit**.",
        "The answer is not always a plain yes or no. Morning fog that should lift by noon may only mean a **delay**. A day of thunderstorms may mean **cancel** and fly another day. And even a clear go needs a backup plan, because forecasts can be wrong.",
      ],
      visual: {
        name: "route-map",
        props: { from: "ALD", to: "FHV" },
        alt: "Map of the fictional Contrail training area with a route drawn north from Alder Field to Fairhaven.",
      },
      callouts: [
        {
          kind: "note",
          title: "Example data only",
          text: "Every report, forecast and place in this lesson is fictional example data, not live weather. For a real flight, get an official briefing from Flight Service (1-800-WX-BRIEF or 1800wxbrief.com) and check aviationweather.gov.",
        },
        {
          kind: "simplified",
          text: "This lesson looks only at the weather. A full go/no-go decision also checks the pilot, the aircraft and outside pressures, as in the PAVE checklist: Pilot, Aircraft, enVironment and External pressures.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx9-order-steps",
        format: "order",
        conceptIds: ["weather-decision-steps"],
        prompt: "Put Jordan's weather decision steps in order, from first to last.",
        items: [
          { id: "brief", text: "Get an official briefing: reports, forecasts and advisories" },
          { id: "worst", text: "Find the worst conditions in the departure, en route and arrival windows" },
          { id: "legal", text: "Compare them with the legal VFR minimums" },
          { id: "personal", text: "Compare them with your personal minimums" },
          { id: "decide", text: "Decide to go, delay or cancel" },
          { id: "backup", text: "If going, plan an alternate airport and an exit" },
        ],
        explanation:
          "You need the weather before you can find its worst point, and the worst point before you can compare it with any minimums. The legal check comes before the stricter personal check, and a go decision always comes with a backup plan.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "legal-minimums",
      title: "Step 3: the legal minimums",
      body: [
        "You met the VFR weather minimums in the Airspace and Airports course. For Jordan's flight, two rules matter most. Alder Field (Class D) and Fairhaven (a Class E surface area) both sit in **surface areas**. To take off, land or enter the traffic pattern there under basic VFR, the **ceiling** must be at least **1,000 ft** and the **ground visibility** at least **3 SM**.",
        "En route, Jordan cruises in Class D or E airspace below 10,000 ft MSL. That needs at least **3 SM** flight visibility, and **500 ft below, 1,000 ft above and 2,000 ft horizontally** from clouds.",
        "METARs and TAFs give cloud heights **above the ground (AGL)**, but your altimeter reads **MSL**. Add the field elevation to find the cloud base in MSL, then stay at least 500 ft below it.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Finding room under the clouds",
          text: "Example data, not live weather. Fictional Alder Field (elevation 420 ft) reports BKN045. The ceiling is 4,500 ft AGL, so the cloud base is about 4,500 + 420 = 4,920 ft MSL. To stay 500 ft below it, Jordan must fly at or below about 4,420 ft MSL near the airport.",
        },
        {
          kind: "simplified",
          text: "Low in Class G airspace by day, the legal minimums are only 1 SM and clear of clouds. Legal does not mean safe, which is one more reason for personal minimums.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx9-room-under-clouds",
        format: "numeric",
        conceptIds: ["weather-decision-steps"],
        prompt:
          "Before takeoff, Jordan reads this METAR from fictional Alder Field. What is the highest altitude Jordan can fly near the airport and still stay 500 ft below the cloud base? Enter feet MSL.",
        given: [
          { label: "METAR", value: "METAR KALD 151453Z 20008KT 10SM BKN030 20/11 A3001 RMK AO2" },
          { label: "Field elevation", value: "420 ft" },
          { label: "Airspace", value: "Class D or E, below 10,000 ft MSL" },
          { label: "Data", value: "Example, not live weather" },
        ],
        answer: 2920,
        tolerance: 0,
        unit: "ft MSL",
        explanation:
          "BKN030 is a 3,000 ft AGL ceiling. Add the elevation: 3,000 + 420 = 3,420 ft MSL. Stay 500 ft below: 3,420 - 500 = 2,920 ft MSL.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "jordans-briefing",
      title: "Steps 1 and 2: Jordan's briefing",
      body: [
        "Jordan's briefing (example data, not live weather) includes the Alder Field METAR, the Fairhaven TAF and the advisories along the route. Alder Field looks good: **10 SM** and **scattered clouds at 5,000 ft**.",
        "Fairhaven is different. Its TAF opens with **VRB04KT 3SM BR OVC006**: mist and an overcast layer at 600 ft. **FM151600** brings **P6SM BKN025**, and **FM151900** brings **P6SM SCT040**. Jordan's arrival window, about 1500Z to 1700Z, starts inside the low overcast.",
        "The advisories add an **AIRMET Sierra for IFR** around Fairhaven until 1600Z, which matches the TAF. There are no SIGMETs or Convective SIGMETs on the route.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Jordan's weather",
          text: "Example data, not live weather. METAR KALD 151353Z 18006KT 10SM SCT050 19/09 A3004 RMK AO2. TAF KFHV 151130Z 1512/1612 VRB04KT 3SM BR OVC006 **FM151600** 17008KT P6SM BKN025 **FM151900** 20010KT P6SM SCT040. AIRMET Sierra: IFR near Fairhaven until 1600Z. KALD and KFHV are fictional stations.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx9-legal-at-arrival",
        format: "scenario",
        conceptIds: ["weather-decision-steps"],
        scenario:
          "Example data, not live weather. Jordan would land at fictional Fairhaven, which has a Class E surface area, at about 1550Z. The Fairhaven TAF reads: TAF KFHV 151130Z 1512/1612 VRB04KT 3SM BR OVC006 **FM151600** 17008KT P6SM BKN025 **FM151900** 20010KT P6SM SCT040",
        prompt: "If the forecast is right, could Jordan land there at 1550Z under basic VFR?",
        options: [
          { id: "no-ceiling", text: "No. The 600 ft ceiling is below the 1,000 ft needed in a surface area" },
          {
            id: "yes-vis",
            text: "Yes. 3 SM meets the visibility minimum for a surface area",
            feedback: "The visibility just meets the 3 SM minimum, but the ceiling fails. Both rules must be met.",
          },
          {
            id: "yes-fm",
            text: "Yes. FM151600 improves things only ten minutes later",
            feedback: "At 1550Z the opening line still applies. Forecast change times are best estimates, so the low clouds could last longer, and ten minutes is no margin at all.",
          },
          {
            id: "no-mist",
            text: "No. VFR flight is never allowed in mist",
            feedback: "Mist alone does not ban VFR flight. Here the problem is the 600 ft ceiling.",
          },
        ],
        answer: "no-ceiling",
        explanation:
          "Inside a surface area, basic VFR needs a ceiling of at least 1,000 ft and at least 3 SM ground visibility. OVC006 is a 600 ft ceiling, so a 1500Z departure is a no-go, or at least a delay.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "personal-minimums",
      title: "Step 4: personal minimums",
      body: [
        "**Personal minimums** are your own limits, **stricter than the legal ones**, matched to your experience and how recently you have flown. Safe pilots know the difference between what is **legal** and what is **smart**.",
        "Set them **on the ground, ahead of time**, when no trip is pulling at you, ideally with your flight instructor. Write them down. On the day of a flight they give you a clear yes or no, instead of a debate with yourself.",
        "Raise them when the flying is harder, for example over unfamiliar or mountainous terrain, or when you have not flown for a while. Lower them only after more training and experience, never on the morning of a flight.",
        "Watch for **get-there-itis**: a fixation on reaching the destination that pushes every other choice out of mind. If you catch yourself thinking a flight will 'probably' be fine, that is the moment for a reality check.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Jordan's personal minimums",
          text: "Example values only. For day VFR cross-country flights, Jordan's limits are: ceiling above 3,000 ft and visibility above 5 SM (the VFR flight category, not marginal VFR); surface wind 15 kt or less, gusts included; and no thunderstorms forecast on the route or at either airport.",
        },
        {
          kind: "safety",
          text: "These numbers are examples for this lesson, not recommendations. Set your own personal minimums with your flight instructor.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx9-legal-not-personal",
        format: "scenario",
        conceptIds: ["personal-minimums"],
        scenario:
          "Example data, not live weather. Jordan could wait and land at fictional Fairhaven at about 1750Z instead. The TAF line in effect then is FM151600 17008KT P6SM BKN025. Jordan's personal minimums are a ceiling above 3,000 ft and visibility above 5 SM.",
        prompt: "What does Jordan's check show for a 1750Z arrival?",
        options: [
          { id: "legal-not-personal", text: "Legal, but the 2,500 ft ceiling is below Jordan's 3,000 ft personal minimum" },
          {
            id: "both-fine",
            text: "Legal and within Jordan's limits, since visibility is more than 6 SM",
            feedback: "Visibility passes, but the 2,500 ft ceiling is below Jordan's 3,000 ft limit. Every item must pass.",
          },
          {
            id: "not-legal",
            text: "Not legal, because VFR needs a ceiling of at least 3,000 ft",
            feedback: "3,000 ft is Jordan's personal minimum, not a legal one. The legal ceiling for a surface area is 1,000 ft.",
          },
          {
            id: "bend",
            text: "Fine, because personal minimums are only a guide that can bend",
            feedback: "Personal minimums only work if you keep them. Bending them on the day defeats their purpose.",
          },
        ],
        answer: "legal-not-personal",
        explanation:
          "BKN025 and P6SM beat the legal surface area minimums of a 1,000 ft ceiling and 3 SM. But a 2,500 ft ceiling is marginal VFR and below Jordan's limit, so Jordan waits for the FM151900 forecast of scattered clouds at 4,000 ft and checks the latest METAR before leaving.",
        difficulty: 2,
      },
    },
    {
      type: "interactive",
      id: "check-reports-against-minimums",
      title: "Check reports against personal minimums",
      widget: "metar-decoder",
      body: [
        "Pick each example report in the decoder and decide whether it meets **Jordan's personal minimums**: ceiling above 3,000 ft and visibility above 5 SM, surface wind 15 kt or less with gusts included, and no thunderstorms.",
        "Use the **flight category badge** as a quick first check, then read the wind and weather groups. A report can be VFR and still fail on its gusts.",
        "The reports are example data from fictional stations, not live weather.",
      ],
    },
    {
      type: "concept",
      id: "alternates-and-exits",
      title: "Step 6: alternates and exits",
      body: [
        "**14 CFR 91.103** lists the **alternatives available if the planned flight cannot be completed** among the things a pilot must know before any flight away from the local airport. So every go decision comes with a backup.",
        "A good **alternate** airport has good weather, ideally away from whatever is causing trouble at your destination. It is within easy reach with your fuel, and you have already looked up its runways, pattern altitude and frequencies. The airport you just left, with known good weather, often works well.",
        "Plan an **exit** too. Pick a **decision point** on the route, such as a checkpoint about halfway, where you compare the real weather with your minimums and choose to continue or divert. If clouds lower or visibility drops, **turn back toward the good weather** while you still can.",
        "Carry fuel for the change of plan. The legal day VFR minimum is enough fuel to reach your first point of intended landing plus **30 minutes** (45 minutes at night). A diversion adds flying time, so a careful plan covers the trip, the diversion **and** the reserve.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Jordan's plan B",
          text: "Example data, not live weather. Alternate: Alder Field itself, about 80 NM back, forecast P6SM SCT050 all day. Decision point: a town checkpoint about halfway to Fairhaven. Exit: if the clouds ahead are below Jordan's personal minimums there, turn back.",
        },
        {
          kind: "safety",
          title: "Never scud run",
          text: "Scud running means flying lower and lower to keep the ground in sight under lowering clouds. Like continuing VFR into clouds, it is a known trap: the pilot can become spatially disoriented or hit terrain or obstacles. Turn around early.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx9-fuel-with-alternate",
        format: "numeric",
        conceptIds: ["alternate-plans"],
        prompt:
          "Jordan wants enough fuel to fly to Fairhaven, return to Alder Field if landing at Fairhaven is not possible, and still land with the day VFR reserve. How much fuel is that? Round to the nearest tenth of a gallon.",
        given: [
          { label: "Alder Field to Fairhaven", value: "50 min" },
          { label: "Fairhaven back to Alder Field", value: "50 min" },
          { label: "Day VFR reserve", value: "30 min" },
          { label: "Fuel burn", value: "8 gph" },
          { label: "Taxi and climb", value: "Not included (simplified)" },
        ],
        answer: 17.3,
        tolerance: 0.2,
        unit: "gal",
        explanation:
          "Total time: 50 + 50 + 30 = 130 min, which is 130 ÷ 60 = 2.17 h. Fuel: 2.17 × 8 = about 17.3 gal. That is more than the legal minimum, which counts only the trip to Fairhaven plus 30 minutes, but it keeps the way home open.",
        difficulty: 3,
      },
    },
    {
      type: "question",
      question: {
        id: "wx9-decision-point",
        format: "scenario",
        conceptIds: ["alternate-plans"],
        scenario:
          "Example data, not live weather. Jordan leaves Alder Field at 1900Z. At the halfway checkpoint, the decision point, the clouds ahead look lower than forecast. Flight Service gives the latest METAR from fictional Fairhaven: 4SM BR BKN014. Behind Jordan, Alder Field still reports 10 SM and scattered clouds at 5,000 ft.",
        prompt: "What should Jordan do?",
        options: [
          { id: "turn-back", text: "Turn back to Alder Field, the planned alternate with good weather" },
          {
            id: "press-on",
            text: "Continue, since a 1,400 ft ceiling and 4 SM are legal for landing",
            feedback: "They are legal, but below Jordan's personal minimums, and the weather is already worse than forecast. It may keep getting worse.",
          },
          {
            id: "scud",
            text: "Continue lower under the clouds and follow a highway to Fairhaven",
            feedback: "That is scud running, a well-known path to hitting terrain or obstacles. Turn around while the way back is clear.",
          },
          {
            id: "on-top",
            text: "Climb above the clouds and look for a gap near Fairhaven",
            feedback: "A VFR pilot must stay clear of clouds and cannot descend through them. If no gap appears, Jordan could be stuck above the layer.",
          },
        ],
        answer: "turn-back",
        explanation:
          "This is exactly what the decision point is for. The weather ahead is below Jordan's personal minimums and worse than forecast, while the alternate behind has good weather. Turning back early keeps every option open.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "wx9-p-lower-minimums-tf",
      format: "true-false",
      conceptIds: ["personal-minimums"],
      prompt: "It is fine to lower your personal minimums on the morning of a flight if passengers are waiting for you.",
      answer: false,
      explanation:
        "False. Personal minimums are set on the ground, ahead of time, so that pressure on the day cannot change them. Waiting passengers are exactly the kind of outside pressure that leads to get-there-itis.",
      difficulty: 1,
    },
    {
      id: "wx9-p-match-decisions",
      format: "match",
      conceptIds: ["weather-decision-steps", "alternate-plans"],
      prompt: "Match each situation with the best decision.",
      pairs: [
        { id: "go", term: "Ceiling and visibility well above your minimums all day", definition: "Go, with an alternate and an exit planned" },
        { id: "delay", term: "Fog at the destination, forecast to lift by early afternoon", definition: "Delay, then check the latest reports again" },
        { id: "cancel", term: "Thunderstorms forecast on the route all afternoon and evening", definition: "Cancel, or reschedule for another day" },
        { id: "divert", term: "Clouds lowering ahead in flight, below your minimums", definition: "Turn back or divert to your alternate" },
      ],
      explanation:
        "Go and delay and cancel are all good decisions in the right weather. Once airborne, the choice becomes continue, turn back or divert, and lowering clouds below your minimums mean it is time to leave.",
      difficulty: 2,
    },
    {
      id: "wx9-p-pirep-agl",
      format: "numeric",
      conceptIds: ["weather-decision-steps", "personal-minimums"],
      prompt:
        "This PIREP comes from near fictional Alder Field. How high above the ground are the cloud bases? Enter feet AGL, then think about Jordan's 3,000 ft personal minimum.",
      given: [
        { label: "PIREP", value: "KALD UA /OV KALD180010/TM 1610/FL050/TP C172/SK BKN032-TOP045/TA 12" },
        { label: "Field elevation", value: "420 ft" },
        { label: "Assumption", value: "The ground nearby is at field elevation" },
        { label: "Data", value: "Example, not live weather" },
      ],
      answer: 2780,
      tolerance: 0,
      unit: "ft AGL",
      explanation:
        "PIREP heights are MSL, so BKN032 means bases at 3,200 ft MSL. Subtract the elevation: 3,200 - 420 = 2,780 ft AGL. That broken layer is below Jordan's 3,000 ft personal minimum, even though it would be a legal ceiling.",
      difficulty: 3,
    },
    {
      id: "wx9-p-thunderstorm-day",
      format: "scenario",
      conceptIds: ["weather-decision-steps"],
      scenario:
        "Example data, not live weather. On another day, Alder Field reports 10 SM and few clouds. Jordan would land at fictional Fairhaven around 2000Z. Its TAF says FM151800 21010KT P6SM SCT050 PROB30 1519/1523 2SM TSRA BKN030CB, and the briefing warns that thunderstorms may develop along the route this afternoon.",
      prompt: "What is the best decision?",
      options: [
        { id: "delay-cancel", text: "Delay or cancel, since thunderstorms may form on the route and at Fairhaven in the window" },
        {
          id: "prob-low",
          text: "Go, because a 30 percent chance means storms probably will not happen",
          feedback: "A 30 percent chance of thunderstorms is a real risk, and Jordan's personal minimums allow no thunderstorms in the forecast.",
        },
        {
          id: "around",
          text: "Go, and fly around any storms that build",
          feedback: "The safest policy is to avoid thunderstorms entirely, and never to land or take off as one approaches. Planning to weave around them is not a safe plan.",
        },
        {
          id: "departure-good",
          text: "Go, because the weather at Alder Field is excellent",
          feedback: "Good weather at departure says nothing about the route and the destination later in the day.",
        },
      ],
      answer: "delay-cancel",
      explanation:
        "The PROB30 group covers Jordan's whole arrival window with possible thunderstorms, and the briefing warns of storms along the route. That fails Jordan's personal minimums, so the answer is to delay or fly another day.",
      difficulty: 3,
    },
    {
      id: "wx9-p-pick-alternate",
      format: "scenario",
      conceptIds: ["alternate-plans"],
      scenario:
        "Example data, not live weather. Jordan needs an alternate for the trip from fictional Alder Field to Fairhaven. Patchy fog is forecast around Fairhaven early in the day. The example trainer cruises at about 105 kt and carries about 4 hours 45 minutes of fuel.",
      prompt: "Which is the best alternate?",
      options: [
        { id: "alder", text: "Alder Field, about 80 NM back along the route, forecast P6SM SCT050 all day" },
        {
          id: "dunmore",
          text: "Dunmore Regional, about 67 NM beyond Fairhaven, under the same fog forecast",
          feedback: "An alternate under the same weather system as the destination may be closed in at the same time.",
        },
        {
          id: "far",
          text: "An airport 500 NM beyond Fairhaven with perfect weather",
          feedback: "After the 80 NM flight to Fairhaven, about 4 hours of fuel would be left. A 500 NM leg would take nearly 5 more hours at 105 kt, more than the fuel left even before the 30 minute reserve.",
        },
        {
          id: "none",
          text: "None, because the Fairhaven TAF improves by afternoon",
          feedback: "Weather can turn out different from the forecast, and fog can linger. Every go decision needs a backup.",
        },
      ],
      answer: "alder",
      explanation:
        "A good alternate has good weather away from the destination's problem, is within easy fuel range, and is familiar. Alder Field ticks every box, and the route back to it is one Jordan has just flown.",
      difficulty: 2,
    },
    {
      id: "wx9-p-91-103-alternatives-tf",
      format: "true-false",
      conceptIds: ["alternate-plans"],
      prompt:
        "Under 14 CFR 91.103, the alternatives available if the planned flight cannot be completed are part of what a pilot must know before a flight away from the local airport.",
      answer: true,
      explanation:
        "True. For any IFR flight or any flight not in the vicinity of an airport, 91.103 requires weather reports and forecasts, fuel requirements, available alternatives and known traffic delays.",
      difficulty: 1,
    },
  ],
};

export default lesson;
