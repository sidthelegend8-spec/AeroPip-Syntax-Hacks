import { ACS_PRIVATE, AIM, CHART_GUIDE, PHAK, cfr14 } from "../../references";

const lesson = {
  id: "class-d-e-g",
  subjectId: "airspace",
  order: 3,
  title: "Class D, E and G Airspace",
  summary:
    "Learn the rules for towered Class D airports, find where Class E begins and Class G ends, and read airspace on a sectional chart.",
  objective:
    "Describe Class D airspace and its radio requirement, explain what happens when a part-time tower closes, name the common Class E floors, describe Class G, and read airspace boundaries and altitude labels on a sectional chart.",
  estimatedMinutes: 9,
  concepts: [
    {
      id: "class-d",
      label: "Class D",
      description:
        "Class D surrounds airports with an operating control tower, generally from the surface to 2,500 ft above the airport, and needs two-way radio communication before entry.",
    },
    {
      id: "class-e-floors",
      label: "Class E floors",
      description:
        "Class E is the remaining controlled airspace, starting at the surface, 700 ft AGL, 1,200 ft AGL or 14,500 ft MSL, up to but not including 18,000 ft MSL.",
    },
    {
      id: "class-g",
      label: "Class G",
      description:
        "Class G is uncontrolled airspace, reaching from the surface up to the floor of the overlying Class E.",
    },
    {
      id: "airspace-on-sectionals",
      label: "Reading airspace on a sectional",
      description:
        "Sectionals show airspace with colored solid and dashed lines, shaded vignettes, and altitude labels in hundreds of feet MSL.",
    },
  ],
  references: [
    {
      ...PHAK,
      section: "Chapter 15: Airspace (Class D and Class E Airspace, Uncontrolled Airspace, Operating Rules and Pilot/Equipment Requirements)",
    },
    { ...AIM, section: "Chapter 3, Section 2: Controlled Airspace (3-2-5 Class D, 3-2-6 Class E)" },
    { ...AIM, section: "Chapter 3, Section 3: Class G Airspace (3-3-1)" },
    cfr14("71.71", "Class E airspace"),
    cfr14("91.126", "Operating on or in the vicinity of an airport in Class G airspace"),
    cfr14("91.127", "Operating on or in the vicinity of an airport in Class E airspace"),
    cfr14("91.129", "Operations in Class D airspace"),
    { ...CHART_GUIDE, section: "VFR Terms and Symbols: Controlled and Uncontrolled Airspace; Airspace Information symbols" },
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task E: National Airspace System" },
  ],
  steps: [
    {
      type: "concept",
      id: "class-d-airspace",
      title: "Class D: airports with a tower",
      body: [
        "**Class D** airspace surrounds airports that have an **operating control tower**. It generally reaches from the surface up to **2,500 ft above the airport elevation**, shown in MSL on charts. There is no standard radius: each area is tailored, often to contain the airport's instrument approaches.",
        "To enter, you must **establish two-way radio communication** with the tower before crossing the boundary, and keep it while inside. The call sign rule is the same as for Class C: 'N123AB, standby' means communication is established, but 'aircraft calling, standby' does not. At a towered airport you also need a clearance from ATC to taxi onto runways and taxiways, take off or land.",
        "Class D itself requires only a two-way radio and no particular pilot certificate. Controllers do not provide separation services to VFR aircraft in Class D, so your lookout still matters.",
      ],
      visual: {
        name: "airspace-profile",
        props: { highlight: "class-d", showLabels: true },
        alt: "Side-view illustration of the airspace classes with the Class D area around a small towered airport highlighted.",
      },
      callouts: [
        {
          kind: "example",
          title: "Alder Field's ceiling",
          text: "In this course's fictional training area, Alder Field (ALD) sits at 420 ft MSL. Class D reaching 2,500 ft above the field tops out at about 2,900 ft MSL, and the chart shows its ceiling as [29], meaning 2,900 ft MSL.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as3-class-d-entry",
        format: "multiple-choice",
        conceptIds: ["class-d"],
        prompt: "What must a VFR pilot do before entering Class D airspace?",
        options: [
          { id: "two-way", text: "Establish two-way radio communication with the control tower" },
          {
            id: "clearance",
            text: "Receive a clearance to enter the airspace",
            feedback: "An entry clearance is a Class B rule. For Class D, two-way communication is enough, though you still need the tower's clearance to land.",
          },
          {
            id: "adsb",
            text: "Turn on ADS-B Out",
            feedback: "Class D itself requires only a two-way radio. ADS-B Out rules come from other airspace, such as the Mode C veil.",
          },
          {
            id: "nothing",
            text: "Nothing; VFR pilots may enter without calling",
            feedback: "That is true of Class E and Class G, not Class D.",
          },
        ],
        answer: "two-way",
        explanation:
          "Before entering Class D, a pilot must establish two-way radio communication with the tower and keep it while inside. Hearing your call sign in the reply means it is established.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "part-time-towers",
      title: "When the tower closes",
      body: [
        "Some towers work only part of the day. On a real sectional, a star after the tower frequency marks a part-time tower. The **Chart Supplement**, the FAA's directory of airports, lists the hours when the Class D is in effect.",
        "When a part-time tower closes, the Class D surface area usually becomes either a **Class E surface area** or **Class G** airspace. The Chart Supplement says which, with words such as 'other times Class E' or 'other times Class G'. If it becomes Class G, the Class G reaches up to the overlying controlled airspace, usually Class E starting at 700 or 1,200 ft AGL.",
        "With the tower closed there is no one to give clearances, so pilots fly as they would at a non-towered airport.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Alder Field after hours",
          text: "Fictional Alder Field has a part-time tower on 118.3. Before an evening flight there, a pilot would check the Chart Supplement entry to learn the tower hours and whether the airspace becomes Class E or Class G after the tower closes.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as3-tower-closed-scenario",
        format: "scenario",
        conceptIds: ["class-d", "class-e-floors"],
        scenario:
          "Sofia plans to land at fictional Alder Field at 9 p.m. In this scenario, the Chart Supplement says the tower operates until 8 p.m., and that the airspace is Class E at other times.",
        prompt: "What will the airspace at the airport's surface be when Sofia arrives?",
        options: [
          { id: "class-e", text: "A Class E surface area, with no tower open to give clearances" },
          {
            id: "class-d",
            text: "Class D, because the chart shows a control tower",
            feedback: "Class D at a part-time tower applies only while the tower is operating. At 9 p.m. it is closed.",
          },
          {
            id: "class-g",
            text: "Class G, because a closed tower always means Class G",
            feedback: "Some part-time Class D areas become Class G, but this airport's entry says Class E.",
          },
          {
            id: "class-c",
            text: "Class C, because a radar approach control takes over",
            feedback: "A closed Class D does not turn into Class C. It becomes Class E or Class G.",
          },
        ],
        answer: "class-e",
        explanation:
          "The Chart Supplement entry 'Class E at other times' means the surface area becomes Class E once the tower closes. Sofia lands as she would at a non-towered airport.",
        difficulty: 3,
      },
    },
    {
      type: "concept",
      id: "class-e-floors",
      title: "Class E: where does it start?",
      body: [
        "**Class E** is the controlled airspace that is not Class A, B, C or D. It usually reaches up to, but not including, 18,000 ft MSL, where Class A begins. VFR pilots have no entry or radio requirement in Class E. Above FL600, the airspace is Class E again.",
        "What changes from place to place is the **floor**. Class E can start at the **surface**, in a **Class E surface area** around some airports without an operating tower. It can start at **700 ft AGL**, in a **transition area** that gives IFR traffic controlled airspace near an airport with an instrument approach. Across most of the country it starts at **1,200 ft AGL**, which also covers the federal airways. Where no lower floor is shown, it starts at **14,500 ft MSL**.",
        "A Class E surface area needs weather reporting at the airport, and it can also take over at a part-time Class C or D airport while the tower is closed.",
      ],
      callouts: [
        {
          kind: "simplified",
          text: "These are the common floors. Some Class E areas begin at other altitudes printed on the chart, and in very high mountains the Class E above 14,500 ft MSL does not reach down to within 1,500 ft of the ground.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as3-match-floors",
        format: "match",
        conceptIds: ["class-e-floors"],
        prompt: "Match each Class E floor with where you find it.",
        pairs: [
          { id: "surface", term: "Surface", definition: "A Class E surface area around some airports without an operating tower" },
          { id: "700", term: "700 ft AGL", definition: "A transition area near an airport with an instrument approach" },
          { id: "1200", term: "1,200 ft AGL", definition: "Most of the country, including the federal airways" },
          { id: "14500", term: "14,500 ft MSL", definition: "Anywhere no lower Class E floor is shown" },
        ],
        explanation:
          "Class E comes down lower where IFR traffic needs controlled airspace: to the surface at some airports, to 700 ft AGL near instrument approaches, and to 1,200 ft AGL along airways and across most of the country.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "class-g-airspace",
      title: "Class G: uncontrolled airspace",
      body: [
        "**Class G** is the airspace that has not been designated as Class A, B, C, D or E. It reaches from the surface up to the floor of the overlying Class E, so its height depends on where you are.",
        "Under a 700 ft transition area, Class G goes up to 700 ft AGL. Across much of the country it goes up to 1,200 ft AGL. In some remote areas with no lower Class E, it can reach all the way up to 14,500 ft MSL. Inside a Class E surface area, or a Class B, C or D surface area, there is no Class G at the surface at all.",
        "ATC does not control traffic in Class G, but the flight rules still apply, including the VFR weather minimums covered in a later lesson. When landing at an airport without an operating tower in Class G, airplanes make all turns to the left unless the airport shows signals or markings for right turns.",
      ],
      visual: {
        name: "airspace-profile",
        props: { highlight: "class-g", showLabels: true },
        alt: "Side-view illustration of the airspace classes with Class G highlighted near the ground, below the floors of Class E.",
      },
      callouts: [
        {
          kind: "example",
          title: "Birch Point",
          text: "Fictional Birch Point (BCH) is a non-towered airport with a CTAF of 122.8, inside a 700 ft Class E transition area. From the runway up to 700 ft above the ground is Class G, and above that is Class E. A VFR pilot can depart and climb through both without calling ATC, using the CTAF to talk with other pilots.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as3-class-g-top",
        format: "numeric",
        conceptIds: ["class-g"],
        prompt:
          "A non-towered airport with a field elevation of 1,350 ft MSL lies inside a 700 ft Class E transition area. Above the airport, up to what MSL altitude does Class G reach? Enter a whole number of feet.",
        given: [
          { label: "Field elevation", value: "1,350 ft MSL" },
          { label: "Class E floor", value: "700 ft AGL" },
        ],
        answer: 2050,
        tolerance: 0,
        unit: "ft MSL",
        explanation:
          "Class G reaches up to the Class E floor. Convert that floor to MSL by adding the field elevation: 1,350 + 700 = 2,050 ft MSL.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "airspace-on-sectionals",
      title: "Reading airspace on a sectional",
      body: [
        "Real sectionals use color and line style to show airspace. **Class B** has **solid blue** lines. **Class C** has **solid magenta** lines. **Class D** has a **dashed blue** line, and a **Class E surface area** has a **dashed magenta** line. Class A is not drawn on VFR charts at all.",
        "Class E floors are shown with **vignettes**, bands of shading that fade away on one side. A **magenta vignette** marks the edge of an area where Class E begins at **700 ft AGL**. A **blue vignette** marks where Class E with a higher floor, such as 1,200 ft AGL, meets Class G. Other floors are marked with a number giving the floor.",
        "Altitude labels are in **hundreds of feet MSL**, written ceiling over floor. **100/30** means a ceiling of 10,000 ft MSL and a floor of 3,000 ft MSL, and **SFC** means the surface. A Class D ceiling sits in a dashed box: **[29]** means up to 2,900 ft MSL. A minus sign, as in **[-29]**, means up to but not including that altitude.",
      ],
      visual: {
        name: "airspace-chart",
        props: { showLegend: true },
        alt: "Fictional chart excerpt with Class B, C, D and E airspace, a restricted area and a MOA, with altitude labels and a legend.",
      },
      callouts: [
        {
          kind: "simplified",
          title: "About our chart pictures",
          text: "The chart pictures in this app are stylized, fictional illustrations drawn in the app's own colors and line styles, not real chart colors. When this lesson mentions blue and magenta, it is describing real charts in words. On the illustration, identify airspace by its line style, legend and labels.",
        },
        {
          kind: "example",
          title: "Touring the fictional chart",
          text: "Lakeport (LKZ) is the Class B, with shelves labeled 100/SFC, 100/30 and 100/50. Granite City (GRC) is the Class C, labeled 48/SFC and 48/20. Alder Field (ALD) is the Class D, with a ceiling of [29]. Fairhaven (FHV) has a Class E surface area, and Birch Point (BCH) sits inside a 700 ft Class E transition area. R-1001 and the Kestrel MOA are special use airspace, covered in the next lesson.",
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
        id: "as3-identify-700",
        format: "identify",
        conceptIds: ["airspace-on-sectionals", "class-e-floors"],
        prompt:
          "The labels on this fictional chart are hidden. Select the area where Class E begins at 700 ft above the ground. Use the legend if you need it.",
        visual: {
          name: "airspace-chart",
          props: { showLabels: false, showLegend: true },
          alt: "Fictional chart excerpt with altitude labels hidden, a legend, and several selectable airspace areas.",
        },
        answer: "class-e-700",
        explanation:
          "The 700 ft Class E transition area is the one around Birch Point. On a real sectional its edge would be marked by a magenta vignette.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "as3-dashed-box",
        format: "multiple-choice",
        conceptIds: ["airspace-on-sectionals"],
        prompt: "On the fictional chart, Alder Field's Class D ceiling is shown as [29] in a dashed box. What does it mean?",
        options: [
          { id: "2900-msl", text: "The Class D goes from the surface up to 2,900 ft MSL" },
          {
            id: "2900-agl",
            text: "The Class D goes up to 2,900 ft above the ground",
            feedback: "Class D ceilings on charts are in MSL. Alder Field sits at 420 ft MSL, so 2,900 ft MSL is about 2,500 ft above the airport.",
          },
          {
            id: "29000",
            text: "The Class D goes up to 29,000 ft MSL",
            feedback: "Chart altitude labels are in hundreds of feet, so 29 means 2,900 ft.",
          },
          {
            id: "not-including",
            text: "The Class D goes up to but not including 2,900 ft MSL",
            feedback: "That is what a minus sign in the box, [-29], would mean. This box has no minus sign.",
          },
        ],
        answer: "2900-msl",
        explanation:
          "A number in a dashed box is a Class D ceiling in hundreds of feet MSL. [29] means the Class D goes from the surface up to 2,900 ft MSL.",
        difficulty: 2,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "as3-p-class-g-height-tf",
      format: "true-false",
      conceptIds: ["class-g"],
      prompt: "Class G airspace always reaches from the surface up to exactly 1,200 ft AGL.",
      answer: false,
      explanation:
        "False. Class G reaches up to whatever Class E floor lies above it: 700 ft AGL in a transition area, 1,200 ft AGL in many places, and up to 14,500 ft MSL in some remote areas.",
      difficulty: 2,
    },
    {
      id: "as3-p-e-surface-line",
      format: "multiple-choice",
      conceptIds: ["airspace-on-sectionals"],
      prompt: "On a real sectional chart, which line marks a Class E surface area?",
      options: [
        { id: "dashed-magenta", text: "A dashed magenta line" },
        { id: "dashed-blue", text: "A dashed blue line", feedback: "A dashed blue line marks Class D." },
        { id: "solid-magenta", text: "A solid magenta line", feedback: "Solid magenta lines mark Class C." },
        { id: "solid-blue", text: "A solid blue line", feedback: "Solid blue lines mark Class B." },
      ],
      answer: "dashed-magenta",
      explanation:
        "A Class E surface area is outlined with a dashed magenta line. Dashed blue is Class D, solid magenta is Class C and solid blue is Class B.",
      difficulty: 1,
    },
    {
      id: "as3-p-identify-class-d",
      format: "identify",
      conceptIds: ["class-d", "airspace-on-sectionals"],
      prompt: "The labels on this fictional chart are hidden. Select the Class D airspace. Use the legend if you need it.",
      visual: {
        name: "airspace-chart",
        props: { showLabels: false, showLegend: true },
        alt: "Fictional chart excerpt with altitude labels hidden, a legend, and several selectable airspace areas.",
      },
      answer: "class-d",
      explanation:
        "The Class D surrounds Alder Field, the airport with a part-time tower. On a real sectional it would be drawn with a dashed blue line.",
      difficulty: 1,
    },
    {
      id: "as3-p-birch-departure",
      format: "scenario",
      conceptIds: ["class-e-floors", "class-g"],
      scenario:
        "Ravi departs fictional Birch Point, a non-towered airport inside a 700 ft Class E transition area, and climbs straight out under VFR.",
      prompt: "Which statement describes his climb?",
      options: [
        {
          id: "g-then-e",
          text: "He starts in Class G and enters Class E at 700 ft above the ground, with no call to ATC required",
        },
        {
          id: "e-from-surface",
          text: "He is in Class E from the moment he lifts off",
          feedback: "That would be a Class E surface area, drawn with a dashed line. Birch Point is in a 700 ft transition area instead.",
        },
        {
          id: "e-at-1200",
          text: "He enters Class E at 1,200 ft above the ground",
          feedback: "The 700 ft transition area lowers the Class E floor to 700 ft AGL here.",
        },
        {
          id: "call-atc",
          text: "He must contact ATC before climbing through 700 ft above the ground",
          feedback: "Class E has no entry or radio requirement for VFR flights.",
        },
      ],
      answer: "g-then-e",
      explanation:
        "Below the 700 ft AGL floor, Birch Point is in Class G. Ravi climbs into Class E at 700 ft above the ground, and neither class requires a VFR pilot to talk to ATC.",
      difficulty: 3,
    },
    {
      id: "as3-p-class-d-height",
      format: "multiple-choice",
      conceptIds: ["class-d"],
      prompt:
        "Which airspace class generally reaches from the surface to 2,500 ft above the airport elevation, around an airport with an operating control tower?",
      options: [
        { id: "class-d", text: "Class D" },
        {
          id: "class-c",
          text: "Class C",
          feedback: "Class C generally reaches 4,000 ft above the airport elevation, around busier airports with radar approach control.",
        },
        {
          id: "class-b",
          text: "Class B",
          feedback: "Class B generally reaches 10,000 ft MSL, around the busiest airports.",
        },
        {
          id: "class-e",
          text: "Class E surface area",
          feedback: "A Class E surface area surrounds an airport without an operating control tower.",
        },
      ],
      answer: "class-d",
      explanation:
        "Class D surrounds towered airports and generally reaches 2,500 ft above the airport elevation. Its exact shape is tailored to each airport.",
      difficulty: 1,
    },
    {
      id: "as3-p-label-floor",
      format: "numeric",
      conceptIds: ["airspace-on-sectionals"],
      prompt: "On a real sectional, a Class B shelf is labeled 100/40. What is the floor of that shelf? Enter a whole number of feet.",
      given: [{ label: "Shelf label", value: "100/40" }],
      answer: 4000,
      tolerance: 0,
      unit: "ft MSL",
      explanation:
        "Labels are ceiling over floor in hundreds of feet MSL. The bottom number, 40, means the floor is 4,000 ft MSL, and the top number, 100, means the ceiling is 10,000 ft MSL.",
      difficulty: 1,
    },
  ],
};

export default lesson;
