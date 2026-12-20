import { ACS_PRIVATE, AIM, CHART_GUIDE, PHAK, cfr14 } from "../../references";

const lesson = {
  id: "class-a-b-c",
  subjectId: "airspace",
  order: 2,
  title: "Class A, B and C Airspace",
  summary:
    "Learn where Class A, B and C airspace sit, what it takes to enter each one, and when you need a transponder and ADS-B Out.",
  objective:
    "Describe the limits of Class A, B and C airspace, explain the clearance, radio and pilot requirements for entering Class B and Class C, and state where a Mode C transponder and ADS-B Out are required.",
  estimatedMinutes: 9,
  concepts: [
    {
      id: "class-a",
      label: "Class A",
      description:
        "Class A runs from 18,000 ft MSL up to and including FL600, and every flight there is IFR with an ATC clearance.",
    },
    {
      id: "class-b-shape",
      label: "Class B shape and purpose",
      description:
        "Class B surrounds the busiest airports, generally from the surface to 10,000 ft MSL, with tailored shelves shaped like an upside-down wedding cake.",
    },
    {
      id: "class-b-entry",
      label: "Entering Class B",
      description:
        "Entering Class B takes an ATC clearance, a two-way radio, a Mode C transponder, ADS-B Out and a qualified pilot.",
    },
    {
      id: "class-c",
      label: "Class C shape and entry",
      description:
        "Class C usually has a 5 NM surface area and a 10 NM shelf up to 4,000 ft above the airport, and needs two-way radio communication before entry.",
    },
    {
      id: "transponder-adsb",
      label: "Transponder and ADS-B Out",
      description:
        "A Mode C transponder and ADS-B Out are required in Class A, B and C, in the 30 NM Mode C veil, above Class B and C up to 10,000 ft MSL, and at high altitudes.",
    },
  ],
  references: [
    {
      ...PHAK,
      section: "Chapter 15: Airspace (Class A, Class B and Class C Airspace; Operating Rules and Pilot/Equipment Requirements)",
    },
    { ...AIM, section: "Chapter 3, Section 2: Controlled Airspace (3-2-1 to 3-2-4)" },
    cfr14("71.33", "Class A airspace areas"),
    cfr14("91.117", "Aircraft speed"),
    cfr14("91.130", "Operations in Class C airspace"),
    cfr14("91.131", "Operations in Class B airspace"),
    cfr14("91.135", "Operations in Class A airspace"),
    cfr14("91.215", "ATC transponder and altitude reporting equipment and use"),
    cfr14("91.225", "Automatic Dependent Surveillance-Broadcast (ADS-B) Out equipment and use"),
    cfr14("61.95", "Operations in Class B airspace and at airports located within Class B airspace"),
    {
      title: "FAA Order JO 7110.65, Air Traffic Control",
      docId: "FAA Order JO 7110.65",
      section: "Paragraph 7-9-2: VFR Aircraft in Class B Airspace",
      url: "https://www.faa.gov/air_traffic/publications/atpubs/atc_html/chap7_section_9.html",
    },
    { ...CHART_GUIDE, section: "VFR Terms and Symbols: Controlled Airspace and Mode C Required Airspace" },
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task E: National Airspace System" },
  ],
  steps: [
    {
      type: "concept",
      id: "class-a-airspace",
      title: "Class A: the high-altitude layer",
      body: [
        "**Class A** airspace generally covers the country from **18,000 ft MSL up to and including FL600**, including the airspace over the waters within 12 NM of the coast of the 48 contiguous states and Alaska. It is the realm of high-flying jets.",
        "Every flight in Class A must be flown under **IFR**, with an ATC clearance received before entering. Each aircraft needs a two-way radio, a transponder that reports altitude, and ADS-B Out, and the pilot must stay in radio contact with ATC.",
        "VFR flight is not allowed in Class A, so it is not drawn on VFR charts. For a pilot flying VFR, 18,000 ft MSL is simply the top of the available airspace.",
      ],
    },
    {
      type: "question",
      question: {
        id: "as2-class-a-limits",
        format: "multiple-choice",
        conceptIds: ["class-a"],
        prompt: "Where does Class A airspace begin and end?",
        options: [
          { id: "18000-fl600", text: "From 18,000 ft MSL up to and including FL600" },
          {
            id: "14500-18000",
            text: "From 14,500 ft MSL up to 18,000 ft MSL",
            feedback: "That band is Class E wherever no lower Class E floor is set. Class A starts at 18,000 ft MSL.",
          },
          {
            id: "sfc-10000",
            text: "From the surface up to 10,000 ft MSL around the busiest airports",
            feedback: "That describes Class B.",
          },
          {
            id: "1200-18000",
            text: "From 1,200 ft AGL up to 18,000 ft MSL",
            feedback: "That is a common range for Class E, which ends just below 18,000 ft MSL.",
          },
        ],
        answer: "18000-fl600",
        explanation:
          "Class A begins at 18,000 ft MSL and goes up to and including FL600, about 60,000 ft. Every flight in it is IFR.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "class-b-shape",
      title: "Class B: the upside-down wedding cake",
      body: [
        "**Class B** airspace surrounds the nation's busiest airports. It generally reaches from the surface up to **10,000 ft MSL**, and each one is tailored to fit its airport and to contain the instrument procedures flown there.",
        "A Class B area has a **surface area** around the main airport plus two or more **shelves** whose floors get higher as you move away from the airport. Seen from the side it looks like an **upside-down wedding cake**. Pilots who do not need to enter can fly below the shelves, above the ceiling or around the edges.",
        "Below a shelf you are outside Class B, but a speed limit applies there: no more than **200 knots** indicated airspeed. Anywhere below 10,000 ft MSL the general limit is 250 knots.",
      ],
      visual: {
        name: "airspace-chart",
        props: { highlight: "class-b" },
        alt: "Fictional chart excerpt with the Lakeport International Class B airspace highlighted and its shelves labeled 100/SFC, 100/30 and 100/50.",
      },
      callouts: [
        {
          kind: "example",
          title: "Reading Lakeport's shelves",
          text: "Lakeport International (LKZ) is a fictional Class B airport in this course's training area. Each label is ceiling over floor, in hundreds of feet MSL. 100/SFC means from the surface up to 10,000 ft MSL. 100/30 means from 3,000 to 10,000 ft MSL, and 100/50 means from 5,000 to 10,000 ft MSL.",
        },
        {
          kind: "simplified",
          title: "About our chart pictures",
          text: "The chart pictures in this app are stylized, fictional illustrations drawn in the app's own colors and line styles, not real chart colors. On a real sectional, Class B is drawn with solid blue lines and blue altitude figures. The next lesson covers airspace chart symbols in detail.",
        },
        {
          kind: "safety",
          title: "Teaching drawings only",
          text: "Never use this app's illustrations for navigation. They are fictional teaching drawings. For real flights, use current official charts.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as2-below-shelf",
        format: "multiple-choice",
        conceptIds: ["class-b-shape"],
        prompt:
          "Ana is flying VFR beneath the fictional Lakeport Class B shelf labeled 100/30 and does not want to enter the Class B. Which altitude keeps her below it?",
        options: [
          { id: "2500", text: "2,500 ft MSL" },
          {
            id: "3500",
            text: "3,500 ft MSL",
            feedback: "100/30 means the shelf starts at 3,000 ft MSL, so 3,500 ft is inside the Class B.",
          },
          {
            id: "5500",
            text: "5,500 ft MSL",
            feedback: "This shelf runs from 3,000 to 10,000 ft MSL, so 5,500 ft is inside it.",
          },
          {
            id: "9500",
            text: "9,500 ft MSL",
            feedback: "The ceiling is 10,000 ft MSL, so 9,500 ft is still inside the Class B.",
          },
        ],
        answer: "2500",
        explanation:
          "The label 100/30 means a ceiling of 10,000 ft MSL and a floor of 3,000 ft MSL. At 2,500 ft MSL Ana is below the floor, outside the Class B, where she must keep her speed at or below 200 knots.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "entering-class-b",
      title: "Entering Class B",
      body: [
        "To enter Class B you need an **ATC clearance**, in any weather. Listen for the word **cleared** together with the airspace, such as **'cleared through Bravo airspace'** or **'cleared to enter Bravo airspace'**. Bravo is the radio word for the letter B. If you hear **'remain outside Bravo airspace'**, stay out.",
        "Hearing your call sign, being given a transponder code or being told 'radar contact' is **not** a clearance. Making sure you have a clearance before crossing the boundary is always the pilot's job.",
        "The aircraft needs a **two-way radio**, a **transponder with altitude reporting (Mode C)** and **ADS-B Out**. The pilot needs at least a private pilot certificate, or, as a student pilot, specific training and an instructor's endorsement. A few of the busiest Class B airports do not allow student pilots to take off or land there at all.",
      ],
      callouts: [
        {
          kind: "note",
          title: "Student pilots and Class B",
          text: "To fly solo in a Class B area, a student pilot needs ground and flight training from an instructor in that specific Class B, plus a logbook endorsement for it dated within the last 90 days. Flying solo to or from an airport inside Class B needs a similar endorsement for that airport.",
        },
        {
          kind: "simplified",
          text: "Sport and recreational pilots also have their own training rules for Class B. This course follows the private pilot path.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as2-radar-contact-scenario",
        format: "scenario",
        conceptIds: ["class-b-entry"],
        scenario:
          "Jamal is approaching the fictional Lakeport Class B. He calls, 'Lakeport Approach, N4512K, ten miles west, four thousand five hundred, request Class Bravo transition.' The controller replies, 'N4512K, squawk zero four one two.' A moment later: 'N4512K, radar contact, nine miles west of Lakeport, four thousand five hundred.'",
        prompt: "What should Jamal do?",
        options: [
          { id: "stay-out", text: "Stay outside the Class B until he hears that he is cleared into it" },
          {
            id: "enter-radar",
            text: "Enter, because the controller has him in radar contact",
            feedback: "Radar contact only means ATC can see him on radar. It is not a clearance.",
          },
          {
            id: "enter-callsign",
            text: "Enter, because the controller answered with his call sign",
            feedback: "A reply with your call sign is enough for Class C and D. Class B needs an actual clearance.",
          },
          {
            id: "enter-code",
            text: "Enter, because he was given a transponder code",
            feedback: "A transponder code helps ATC identify him. It does not clear him into the Class B.",
          },
        ],
        answer: "stay-out",
        explanation:
          "Class B needs an ATC clearance, with words like 'cleared through Bravo airspace'. Until Jamal hears that, he must stay outside, and he can ask the controller if he is unsure.",
        difficulty: 3,
      },
    },
    {
      type: "concept",
      id: "class-c-airspace",
      title: "Class C: two rings around a busy airport",
      body: [
        "**Class C** surrounds busy airports that have an operating control tower and a radar approach control. Each area is tailored, but most follow the same pattern of two rings.",
        "The inner ring, the **surface area**, has a radius of **5 NM** and reaches from the surface up to **4,000 ft above the airport elevation**. The outer ring, the **shelf**, extends out to **10 NM** and runs from **1,200 ft** up to **4,000 ft above the airport elevation**. Charts show these limits in MSL.",
        "To enter Class C you must **establish two-way radio communication** with the ATC facility first. If the controller answers using your call sign, even with just 'N123AB, standby', communication is established and you may enter. A reply without your call sign, such as 'aircraft calling, standby', does not count. 'Remain outside the Class Charlie airspace' means stay out.",
        "Class C also requires a transponder with altitude reporting and ADS-B Out, but no particular pilot certificate. Around it is an **outer area**, normally 20 NM from the airport, where approach control offers its services. The outer area is not Class C, taking part is voluntary, and it is not drawn on charts.",
      ],
      visual: {
        name: "airspace-chart",
        props: { highlight: "class-c" },
        alt: "Fictional chart excerpt with the Granite City Class C airspace highlighted, its rings labeled 48/SFC and 48/20.",
      },
      callouts: [
        {
          kind: "example",
          title: "Granite City's rings",
          text: "Fictional Granite City (GRC) has a field elevation of 800 ft MSL. Its surface area label 48/SFC means from the surface up to 4,800 ft MSL (800 + 4,000). Its shelf label 48/20 means from 2,000 ft MSL (800 + 1,200) up to 4,800 ft MSL. On a real sectional these lines and figures would be solid magenta.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as2-call-sign-scenario",
        format: "scenario",
        conceptIds: ["class-c"],
        scenario:
          "Lucia is flying toward the fictional Granite City Class C. Well before the boundary she calls, 'Granite Approach, N732LM, twelve miles south, three thousand five hundred, landing Granite City.'",
        prompt: "Which reply from the controller lets her enter the Class C?",
        options: [
          { id: "callsign-standby", text: "'N732LM, standby.'" },
          {
            id: "aircraft-calling",
            text: "'Aircraft calling Granite Approach, standby.'",
            feedback: "Without her call sign, two-way communication is not established, so she must stay out.",
          },
          {
            id: "remain-outside",
            text: "'N732LM, remain outside the Class Charlie airspace and standby.'",
            feedback: "The controller used her call sign but told her to stay out, so she must remain outside.",
          },
          {
            id: "no-reply",
            text: "No reply yet, but she is sure she called on the right frequency",
            feedback: "Communication is two-way. Until the controller answers with her call sign, she must stay out.",
          },
        ],
        answer: "callsign-standby",
        explanation:
          "For Class C, two-way radio communication is established when the controller answers with your call sign. 'N732LM, standby' does that, so Lucia may enter unless she is told to remain outside.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "as2-shelf-floor",
        format: "numeric",
        conceptIds: ["class-c"],
        prompt:
          "A Class C airport has a field elevation of 1,300 ft MSL. Its shelf begins 1,200 ft above the airport elevation. At what MSL altitude is the floor of the shelf? Enter a whole number of feet.",
        given: [
          { label: "Field elevation", value: "1,300 ft MSL" },
          { label: "Shelf floor", value: "1,200 ft above the airport elevation" },
        ],
        answer: 2500,
        tolerance: 0,
        unit: "ft MSL",
        explanation:
          "Add the field elevation to the height above the airport: 1,300 + 1,200 = 2,500 ft MSL. A chart would show this shelf's floor as 25.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "transponder-and-adsb",
      title: "Transponder and ADS-B Out",
      body: [
        "A **transponder** answers ATC radar with a four-digit code the controller assigns, so your airplane can be picked out on the screen. With **Mode C**, it also reports your pressure altitude in 100 ft steps. **ADS-B Out** equipment broadcasts your airplane's position and other information, which ATC uses to track it.",
        "A Mode C transponder and ADS-B Out are both required: in **Class A, B and C**; within **30 NM of a Class B primary airport**, from the surface up to 10,000 ft MSL, an area called the **Mode C veil**; **above** a Class B or C area, within its lateral limits, up to 10,000 ft MSL; and at and above **10,000 ft MSL** over the 48 contiguous states, except within 2,500 ft of the ground.",
        "If your airplane has them, keep the transponder on in all controlled airspace and ADS-B Out on at all times, unless ATC directs otherwise.",
      ],
      callouts: [
        {
          kind: "note",
          title: "The Mode C veil on a chart",
          text: "On a real sectional, the Mode C veil is drawn as a thin solid magenta circle with a label giving its 30 NM radius. Our fictional chart does not show it.",
        },
        {
          kind: "simplified",
          title: "Some exceptions",
          text: "Aircraft never certificated with an engine-driven electrical system, such as some older airplanes, gliders and balloons, may fly in the Mode C veil without this equipment if they stay outside Class A, B and C and below the Class B or C ceiling or 10,000 ft MSL, whichever is lower. ATC can also approve deviations; a flight with no transponder or no ADS-B Out must ask at least one hour ahead.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as2-match-equipment",
        format: "match",
        conceptIds: ["transponder-adsb"],
        prompt: "Match each term with its description.",
        pairs: [
          {
            id: "code",
            term: "Transponder code",
            definition: "The four-digit number ATC assigns so your airplane can be picked out on radar",
          },
          { id: "mode-c", term: "Mode C", definition: "Transponder feature that reports pressure altitude in 100 ft steps" },
          { id: "adsb", term: "ADS-B Out", definition: "Equipment that broadcasts the airplane's position" },
          {
            id: "veil",
            term: "Mode C veil",
            definition: "Within 30 NM of a Class B primary airport, from the surface to 10,000 ft MSL",
          },
        ],
        explanation:
          "The transponder replies with your code and, with Mode C, your altitude. ADS-B Out broadcasts your position. Both are needed in the Mode C veil around Class B airports.",
        difficulty: 2,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "as2-p-class-a-vfr-tf",
      format: "true-false",
      conceptIds: ["class-a"],
      prompt: "On a perfectly clear day, a pilot may fly VFR in Class A airspace as long as they stay in radio contact with ATC.",
      answer: false,
      explanation:
        "False. Every flight in Class A must be flown under IFR with an ATC clearance, whatever the weather.",
      difficulty: 1,
    },
    {
      id: "as2-p-identify-class-c",
      format: "identify",
      conceptIds: ["class-c"],
      prompt: "The labels on this fictional chart are hidden. Select the Class C airspace. Use the legend if you need it.",
      visual: {
        name: "airspace-chart",
        props: { showLabels: false, showLegend: true },
        alt: "Fictional chart excerpt with altitude labels hidden, a legend, and several selectable airspace areas.",
      },
      answer: "class-c",
      explanation:
        "Class C usually has two rings: a 5 NM surface area and a shelf out to 10 NM. On this chart it surrounds Granite City.",
      difficulty: 1,
    },
    {
      id: "as2-p-student-class-b",
      format: "multiple-choice",
      conceptIds: ["class-b-entry"],
      prompt: "A student pilot wants to fly solo through a Class B area. What does she need first?",
      options: [
        {
          id: "training-endorsement",
          text: "Ground and flight training in that specific Class B, and an instructor's endorsement for it dated within the last 90 days",
        },
        {
          id: "transponder-only",
          text: "Nothing beyond a working transponder and ADS-B Out",
          feedback: "The airplane's equipment is only part of it. A student pilot also needs specific training and an endorsement.",
        },
        {
          id: "private-only",
          text: "A private pilot certificate, because students may never enter Class B",
          feedback: "Students may fly solo in Class B with the right training and endorsement. Only a few of the busiest airports bar student takeoffs and landings.",
        },
        {
          id: "instrument",
          text: "An instrument rating",
          feedback: "VFR flight in Class B does not need an instrument rating.",
        },
      ],
      answer: "training-endorsement",
      explanation:
        "A student pilot needs ground and flight training in that specific Class B and a logbook endorsement dated within the 90 days before the flight. She still needs an ATC clearance each time she enters.",
      difficulty: 2,
    },
    {
      id: "as2-p-above-class-c-scenario",
      format: "scenario",
      conceptIds: ["transponder-adsb", "class-c"],
      scenario:
        "Malik is flying VFR at 6,500 ft MSL directly over the fictional Granite City airport. Its Class C tops out at 4,800 ft MSL, and the airspace above it is Class E.",
      prompt: "Which statement is true?",
      options: [
        {
          id: "equipment-required",
          text: "He needs his Mode C transponder and ADS-B Out working, but he does not have to talk to Granite Approach",
        },
        {
          id: "nothing",
          text: "No special rules apply, because he is above the Class C",
          feedback: "Transponder and ADS-B Out rules extend above a Class C area, within its lateral limits, up to 10,000 ft MSL.",
        },
        {
          id: "radio",
          text: "He must establish two-way radio communication with Granite Approach",
          feedback: "That is required to enter the Class C itself. At 6,500 ft MSL he is above it, in Class E.",
        },
        {
          id: "clearance",
          text: "He needs an ATC clearance to fly over the airport",
          feedback: "Clearances for VFR flights are a Class B requirement, not Class C, and he is not even inside the Class C.",
        },
      ],
      answer: "equipment-required",
      explanation:
        "Above a Class C area, within its lateral limits and up to 10,000 ft MSL, a Mode C transponder and ADS-B Out are required. The radio requirement applies only inside the Class C.",
      difficulty: 3,
    },
    {
      id: "as2-p-class-b-shape-tf",
      format: "true-false",
      conceptIds: ["class-b-shape"],
      prompt:
        "Every Class B area has the same standard shape: a 5 NM ring from the surface to 4,000 ft above the airport, plus a 10 NM shelf.",
      answer: false,
      explanation:
        "False. That standard two-ring shape describes a typical Class C. Each Class B area is individually tailored, with a surface area and two or more shelves, generally up to 10,000 ft MSL.",
      difficulty: 1,
    },
    {
      id: "as2-p-outer-area",
      format: "multiple-choice",
      conceptIds: ["class-c"],
      prompt: "What is the outer area around a Class C airport?",
      options: [
        {
          id: "voluntary",
          text: "An area, normally 20 NM from the airport, where approach control offers services; it is not Class C and taking part is voluntary",
        },
        {
          id: "part-of-c",
          text: "The outermost part of the Class C, where two-way radio communication is required",
          feedback: "The outer area is outside the Class C. The radio requirement applies only inside the Class C itself.",
        },
        {
          id: "veil",
          text: "The 30 NM area where a Mode C transponder is required",
          feedback: "That is the Mode C veil, which surrounds Class B primary airports, not Class C airports.",
        },
        {
          id: "charted-shelf",
          text: "A shelf drawn on the chart with its own floor and ceiling",
          feedback: "The outer area is not drawn on charts. The charted shelf is the 10 NM ring.",
        },
      ],
      answer: "voluntary",
      explanation:
        "The outer area, normally 20 NM from the primary airport, is where approach control offers Class C services. It is not Class C, it is not charted, and pilots may choose whether to take part.",
      difficulty: 2,
    },
  ],
};

export default lesson;
