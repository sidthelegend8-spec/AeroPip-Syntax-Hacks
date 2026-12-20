import { ACS_PRIVATE, AIM, PHAK, cfr14 } from "../../references";

const lesson = {
  id: "national-airspace-system",
  subjectId: "airspace",
  order: 1,
  title: "The National Airspace System",
  summary:
    "See why the sky is divided, tell controlled airspace from uncontrolled airspace, meet the six airspace classes and read their limits in MSL and AGL.",
  objective:
    "Explain why airspace is divided, tell controlled airspace from uncontrolled airspace, name the six U.S. airspace classes and where each one is found, and convert airspace floors and ceilings between MSL and AGL.",
  estimatedMinutes: 8,
  concepts: [
    {
      id: "airspace-purpose",
      label: "Why airspace is divided",
      description:
        "Airspace is divided so that busy, complex traffic gets more control while quieter areas keep fewer requirements, all to prevent collisions and keep traffic moving.",
    },
    {
      id: "controlled-uncontrolled",
      label: "Controlled and uncontrolled airspace",
      description:
        "Classes A, B, C, D and E are controlled airspace, where ATC services are provided; Class G is uncontrolled, but VFR rules still apply there.",
    },
    {
      id: "airspace-classes",
      label: "The six airspace classes",
      description:
        "U.S. airspace uses six classes, A, B, C, D, E and G, each with its own location and rules.",
    },
    {
      id: "msl-agl-limits",
      label: "Floors and ceilings in MSL and AGL",
      description:
        "Airspace floors and ceilings are given in feet above mean sea level (MSL) or above ground level (AGL), and pilots convert between them using the ground elevation.",
    },
  ],
  references: [
    { ...PHAK, section: "Chapter 15: Airspace (Introduction, Controlled Airspace, Uncontrolled Airspace)" },
    { ...AIM, section: "Chapter 3, Section 1: General (3-1-1 to 3-1-3)" },
    { ...AIM, section: "Chapter 3, Section 2: Controlled Airspace (3-2-1, 3-2-2, 3-2-6)" },
    { ...AIM, section: "Chapter 3, Section 3: Class G Airspace (3-3-1)" },
    cfr14("71.33", "Class A airspace areas"),
    cfr14("71.71", "Class E airspace"),
    {
      title: "FAA: National Airspace System",
      docId: "Federal Aviation Administration",
      url: "https://www.faa.gov/air_traffic/nas",
    },
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task E: National Airspace System" },
  ],
  steps: [
    {
      type: "concept",
      id: "why-the-sky-is-divided",
      title: "Why the sky is divided",
      body: [
        "On any day, the sky over the United States is shared by airliners, business jets, military aircraft, helicopters, gliders, balloons and small trainers. They fly at very different speeds for very different reasons, so one set of rules for the whole sky would not work well.",
        "So the FAA divides the sky into areas of **airspace**, each with its own rules. How an area is classified depends on how busy and complex the traffic is, the kind of flying done there, the level of safety needed, and the national and public interest. Busy airspace around big airports gets the most control. Quiet airspace far from airports keeps the fewest requirements.",
        "**Air traffic control (ATC)** guides aircraft from the ground by radio and radar. Its main job is to prevent collisions and to organize and expedite the flow of traffic. The airspace, together with the airports, navigation aids, charts, rules and people that serve it, makes up the **National Airspace System (NAS)**.",
      ],
      visual: {
        name: "airspace-profile",
        props: { showLabels: true },
        alt: "Side-view illustration of the airspace classes, not to scale: Class A high above, Class B, C and D around three airports, Class E above them and Class G near the ground.",
      },
      callouts: [
        {
          kind: "note",
          title: "More than six classes of rules",
          text: "Airspace also includes special use areas, such as restricted areas and military operations areas. This lesson focuses on the six airspace classes that cover the whole country.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as1-why-divide",
        format: "multiple-choice",
        conceptIds: ["airspace-purpose"],
        prompt: "Why does the FAA divide the airspace into classes with different rules?",
        options: [
          {
            id: "match-traffic",
            text: "So busy, complex airspace gets more control while quieter airspace keeps fewer requirements",
          },
          {
            id: "states",
            text: "So each state can set its own flying rules",
            feedback: "Airspace classes are set by the FAA for the whole country, not by individual states.",
          },
          {
            id: "no-lookout",
            text: "So pilots in controlled airspace never need to look out for other aircraft",
            feedback: "Pilots must always see and avoid other aircraft, in every class of airspace.",
          },
          {
            id: "fees",
            text: "So pilots can be charged a different fee in each class",
            feedback: "Airspace classes are about safety and traffic flow, not fees.",
          },
        ],
        answer: "match-traffic",
        explanation:
          "Classification depends on how busy and complex the traffic is, the kind of flying, the level of safety needed and the national and public interest. The rules fit the traffic.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "controlled-and-uncontrolled",
      title: "Controlled and uncontrolled airspace",
      body: [
        "Pilots fly under one of two sets of rules. Under **visual flight rules (VFR)**, the pilot navigates and avoids other aircraft mainly by looking outside, so good weather is needed. Under **instrument flight rules (IFR)**, the pilot can fly by reference to the instruments, following an ATC clearance.",
        "**Controlled airspace** is the name for Classes **A, B, C, D and E**. In controlled airspace, ATC provides service to IFR flights, and to VFR flights in the ways each class allows. Every IFR flight in controlled airspace needs an IFR flight plan and an ATC clearance.",
        "Controlled does not mean every pilot must talk to ATC. A VFR pilot can fly through **Class E** without making a single radio call. What changes from class to class are the entry, radio and equipment requirements, which the next lessons cover.",
        "**Uncontrolled airspace** is **Class G**. There, ATC has no authority or responsibility to control air traffic. The flight rules still apply, though, including the VFR weather minimums you will meet in a later lesson.",
      ],
      callouts: [
        {
          kind: "safety",
          title: "Uncontrolled is not unregulated",
          text: "In Class G there may be no controller watching out for you. Keep a careful lookout, follow the VFR rules, and tell other pilots where you are on the radio when you can.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as1-class-e-radio-tf",
        format: "true-false",
        conceptIds: ["controlled-uncontrolled"],
        prompt: "Class E is controlled airspace, so a pilot flying VFR must talk to ATC before flying through it.",
        answer: false,
        explanation:
          "False. Class E is controlled airspace, but it has no entry or radio requirement for VFR flights. Controlled means ATC services are provided, not that every pilot must call.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "six-classes",
      title: "The six airspace classes",
      body: [
        "U.S. airspace uses six classes, named by letter: **A, B, C, D, E and G**. Notice that there is no Class F on the list.",
        "**Class A** is the high-altitude airspace from 18,000 ft MSL up to and including FL600, and everyone there flies IFR. **Class B** surrounds the nation's busiest airports. **Class C** surrounds busy airports that have a control tower and a radar approach control. **Class D** surrounds airports with an operating control tower.",
        "**Class E** is all the controlled airspace that is not A, B, C or D, and it covers a large part of the country. **Class G** is whatever is left: the uncontrolled airspace, usually close to the ground.",
      ],
      callouts: [
        {
          kind: "note",
          title: "When airspace overlaps",
          text: "If two kinds of airspace overlap, the rules of the more restrictive one apply. Class A is the most restrictive, then B, C, D and E, and Class G is the least.",
        },
        {
          kind: "simplified",
          title: "Flight levels",
          text: "A flight level is an altitude measured with the altimeter set to a standard 29.92 inches of mercury, stated in hundreds of feet. FL600 means about 60,000 ft. You will not need flight levels to fly a trainer, but they mark the top of Class A.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as1-match-classes",
        format: "match",
        conceptIds: ["airspace-classes"],
        prompt: "Match each airspace class with where it is found.",
        pairs: [
          { id: "class-a", term: "Class A", definition: "From 18,000 ft MSL up to and including FL600, IFR only" },
          { id: "class-b", term: "Class B", definition: "Around the nation's busiest airports" },
          {
            id: "class-c",
            term: "Class C",
            definition: "Around busy airports with a control tower and radar approach control",
          },
          { id: "class-d", term: "Class D", definition: "Around airports with an operating control tower" },
          { id: "class-g", term: "Class G", definition: "The uncontrolled airspace left over, usually near the ground" },
        ],
        explanation:
          "Each class fits a kind of traffic: A for high-altitude IFR flying, B, C and D around airports from busiest to less busy, and G where no controlled airspace has been set up.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "how-the-layers-fit",
      title: "How the layers fit together",
      body: [
        "Picture the airspace as layers. Close to the ground over much of the country is **Class G**. Above it, starting at a set floor, is **Class E**, which reaches up to, but not including, 18,000 ft MSL. Above that is **Class A**, up to and including FL600. Above FL600 the airspace is Class E again.",
        "Around airports the picture changes. **Class B, C and D** areas sit around their airports, starting at the surface. Class B and C areas also have wider shelves that start higher up.",
        "Each area has a **floor**, its lowest altitude, and a **ceiling**, its highest. To know which airspace you are in, compare your position and altitude with the floors and ceilings around you.",
      ],
      visual: {
        name: "airspace-profile",
        props: { showLabels: true, showAltitudes: true },
        alt: "Side-view illustration of the airspace layers, not to scale, with altitude figures such as 18,000 MSL, 1,200 AGL and 700 AGL marking the class boundaries.",
      },
      callouts: [
        {
          kind: "example",
          title: "Climbing out of a country airport",
          text: "Kai departs a small airport with no tower, in an area where Class E begins 1,200 ft above the ground. He takes off in Class G. As he climbs through 1,200 ft above the ground, he enters Class E. If he kept climbing past 18,000 ft MSL he would enter Class A, where he could only fly IFR with a clearance.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as1-identify-class-g",
        format: "identify",
        conceptIds: ["controlled-uncontrolled", "airspace-classes"],
        prompt: "Select the uncontrolled airspace.",
        visual: {
          name: "airspace-profile",
          props: { showLabels: false },
          alt: "Side-view illustration of the airspace classes with the class letters hidden and each area selectable.",
        },
        answer: "class-g",
        explanation:
          "Class G is the only uncontrolled airspace. In the drawing it lies closest to the ground, below the floor of Class E.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "msl-and-agl",
      title: "Floors and ceilings: MSL and AGL",
      body: [
        "Altitudes are measured two ways. **MSL** (mean sea level) is height above the average level of the sea. Your altimeter, set to the local setting, shows roughly your height above MSL. **AGL** (above ground level) is height above the ground directly below you.",
        "To convert, use the ground elevation: **AGL = MSL minus ground elevation**, and **MSL = AGL plus ground elevation**. Over ground that is 1,000 ft MSL, flying at 3,500 ft MSL puts you 2,500 ft AGL.",
        "Airspace limits use both. Class A starts at 18,000 ft MSL, and Class B generally reaches up to 10,000 ft MSL. Many Class E floors are AGL, such as 700 ft or 1,200 ft. Class C and D are defined in feet above the airport's elevation, but charts show them in MSL, so the field elevation is already added in.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Granite City's Class C",
          text: "In this course's fictional training area, Granite City's field elevation is 800 ft MSL. Its Class C surface area reaches 4,000 ft above the airport, which is 800 + 4,000 = 4,800 ft MSL. That MSL number is the one the chart shows.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as1-class-d-ceiling-agl",
        format: "numeric",
        conceptIds: ["msl-agl-limits"],
        prompt:
          "A towered airport has a field elevation of 1,100 ft MSL. Its Class D ceiling is charted as 3,600 ft MSL. How high is the ceiling above the airport? Enter a whole number of feet.",
        given: [
          { label: "Field elevation", value: "1,100 ft MSL" },
          { label: "Class D ceiling", value: "3,600 ft MSL" },
        ],
        answer: 2500,
        tolerance: 0,
        unit: "ft above the airport",
        explanation:
          "Subtract the field elevation from the MSL ceiling: 3,600 minus 1,100 = 2,500 ft. That matches the usual Class D ceiling of 2,500 ft above the airport.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "as1-farmland-scenario",
        format: "scenario",
        conceptIds: ["msl-agl-limits", "controlled-uncontrolled"],
        scenario:
          "Diego is flying over farmland where the ground is 1,000 ft MSL. In this area, Class G lies below a Class E floor of 1,200 ft AGL, and there is no other airspace nearby. His altimeter reads 2,000 ft MSL.",
        prompt: "Which airspace is Diego in?",
        options: [
          { id: "class-g", text: "Class G, because he is only 1,000 ft above the ground" },
          {
            id: "class-e",
            text: "Class E, because 2,000 ft is higher than 1,200 ft",
            feedback: "That compares an MSL altitude with an AGL floor. Convert first: 2,000 minus 1,000 = 1,000 ft AGL.",
          },
          {
            id: "class-a",
            text: "Class A, because he is above the Class E floor",
            feedback: "Class A does not begin until 18,000 ft MSL.",
          },
          {
            id: "always-e",
            text: "Class E, because all airspace over farmland is controlled",
            feedback: "Class G exists below the Class E floor. Here that floor is 1,200 ft above the ground.",
          },
        ],
        answer: "class-g",
        explanation:
          "Convert MSL to AGL before comparing: 2,000 ft MSL minus 1,000 ft of ground = 1,000 ft AGL. That is below the 1,200 ft AGL floor of Class E, so Diego is still in Class G.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "as1-p-atc-purpose",
      format: "multiple-choice",
      conceptIds: ["airspace-purpose"],
      prompt: "What is the main purpose of the air traffic control system?",
      options: [
        { id: "prevent-collisions", text: "To prevent collisions and to organize and expedite the flow of traffic" },
        {
          id: "replace-lookout",
          text: "To take over the pilot's job of watching for other aircraft",
          feedback: "Pilots keep the responsibility to see and avoid other aircraft, even when talking to ATC.",
        },
        {
          id: "weather",
          text: "To forecast the weather for each flight",
          feedback: "Weather forecasts come from weather services. ATC's main job is separating and organizing traffic.",
        },
        {
          id: "certify",
          text: "To inspect airplanes before they fly",
          feedback: "Inspections are a maintenance matter. ATC manages aircraft that are moving through the system.",
        },
      ],
      answer: "prevent-collisions",
      explanation:
        "ATC exists to prevent collisions and keep traffic flowing in an orderly way. Airspace classes decide how much of that service, and how many requirements, each area has.",
      difficulty: 1,
    },
    {
      id: "as1-p-identify-class-a",
      format: "identify",
      conceptIds: ["airspace-classes"],
      prompt: "Select the airspace where every aircraft must fly under IFR.",
      visual: {
        name: "airspace-profile",
        props: { showLabels: false },
        alt: "Side-view illustration of the airspace classes with the class letters hidden and each area selectable.",
      },
      answer: "class-a",
      explanation:
        "Class A, the high layer from 18,000 ft MSL up to and including FL600, is IFR only. In the drawing it sits above everything else.",
      difficulty: 1,
    },
    {
      id: "as1-p-class-g-rules-tf",
      format: "true-false",
      conceptIds: ["controlled-uncontrolled"],
      prompt: "Because Class G is uncontrolled, no VFR weather minimums apply there.",
      answer: false,
      explanation:
        "False. ATC does not control traffic in Class G, but the flight rules, including VFR weather minimums, still apply.",
      difficulty: 1,
    },
    {
      id: "as1-p-order-boundaries",
      format: "order",
      conceptIds: ["airspace-classes", "msl-agl-limits"],
      prompt:
        "Over flat farmland near sea level, far from any airport, Class E begins at 1,200 ft AGL. Put these boundaries in order from lowest to highest.",
      items: [
        { id: "surface", text: "The surface, where Class G begins" },
        { id: "e-floor", text: "1,200 ft AGL, where Class E begins" },
        { id: "a-floor", text: "18,000 ft MSL, where Class A begins" },
        { id: "a-ceiling", text: "FL600, the top of Class A" },
      ],
      explanation:
        "From the ground up: Class G from the surface, Class E from 1,200 ft AGL up to but not including 18,000 ft MSL, then Class A up to and including FL600.",
      difficulty: 2,
    },
    {
      id: "as1-p-class-e-scenario",
      format: "scenario",
      conceptIds: ["controlled-uncontrolled"],
      scenario:
        "Mei is flying VFR in Class E airspace between two towns, far from any airport, and is not talking to anyone on the radio. Her friend says she is breaking the rules, because Class E is controlled airspace.",
      prompt: "Who is right?",
      options: [
        { id: "mei", text: "Mei: Class E has no radio requirement for VFR flights, though she must still follow the VFR rules" },
        {
          id: "friend-clearance",
          text: "Her friend: Mei needs an ATC clearance to be in any controlled airspace",
          feedback: "IFR flights need a clearance in any controlled airspace, but a VFR flight needs one to enter Class B (and for special VFR), not Class C, D or E.",
        },
        {
          id: "friend-radio",
          text: "Her friend: every pilot in controlled airspace must be talking to ATC",
          feedback: "Controlled means ATC services are provided. A VFR pilot in Class E does not have to use them.",
        },
        {
          id: "neither",
          text: "Neither: Class E is uncontrolled airspace",
          feedback: "Class E is controlled. Only Class G is uncontrolled.",
        },
      ],
      answer: "mei",
      explanation:
        "Class E is controlled airspace, but VFR pilots have no entry or radio requirement there. Mei is legal as long as she follows the VFR rules.",
      difficulty: 2,
    },
    {
      id: "as1-p-granite-msl",
      format: "multiple-choice",
      conceptIds: ["msl-agl-limits"],
      prompt:
        "In the fictional training area, Granite City's field elevation is 800 ft MSL, and its Class C surface area reaches 4,000 ft above the airport. What is the top of that surface area in feet MSL?",
      options: [
        { id: "4800", text: "4,800 ft MSL" },
        {
          id: "4000",
          text: "4,000 ft MSL",
          feedback: "4,000 ft is the height above the airport. Add the field elevation to get MSL.",
        },
        {
          id: "3200",
          text: "3,200 ft MSL",
          feedback: "That subtracts the field elevation. To go from above-the-airport to MSL, add it.",
        },
        {
          id: "800",
          text: "800 ft MSL",
          feedback: "800 ft MSL is the field elevation, the bottom of the airspace at the airport, not its top.",
        },
      ],
      answer: "4800",
      explanation:
        "MSL = height above the airport + field elevation: 4,000 + 800 = 4,800 ft MSL. Charts show Class C limits in MSL, so this is the number you would see.",
      difficulty: 2,
    },
  ],
};

export default lesson;
