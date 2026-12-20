import { AIM, PHAK, cfr14 } from "../../references";

const lesson = {
  id: "vfr-weather-minimums",
  subjectId: "airspace",
  order: 5,
  title: "VFR Weather Minimums",
  summary: "Learn how far you must be able to see, and how far you must stay from clouds, to fly VFR in each class of airspace.",
  objective:
    "State the VFR flight visibility and cloud distance minimums for each class of airspace, explain how the Class G minimums change with height and time of day, and apply the ceiling and visibility rules at airports inside a surface area.",
  estimatedMinutes: 9,
  concepts: [
    {
      id: "vfr-visibility",
      label: "Flight visibility",
      description:
        "VFR flight needs a minimum flight visibility of 1, 3 or 5 statute miles, depending on the airspace class, the altitude and the time of day.",
    },
    {
      id: "cloud-clearance",
      label: "Distance from clouds",
      description:
        "Each airspace class sets how far VFR aircraft must stay below, above and beside clouds, from simply clear of clouds up to 1,000 ft vertically and 1 SM horizontally.",
    },
    {
      id: "class-g-minimums",
      label: "Class G by day and night",
      description:
        "Class G minimums depend on height above the ground, altitude above sea level, and whether it is day or night.",
    },
    {
      id: "surface-area-vfr",
      label: "Ceiling and visibility at controlled airports",
      description:
        "Inside a surface area, VFR flight beneath the clouds needs a ceiling of at least 1,000 ft, and taking off, landing or entering the pattern needs 3 SM ground visibility.",
    },
  ],
  references: [
    cfr14("91.155", "Basic VFR weather minimums"),
    cfr14("91.157", "Special VFR weather minimums"),
    { ...cfr14("1.1", "General definitions"), section: "Ceiling, flight visibility, ground visibility and night" },
    { ...PHAK, section: "Chapter 15: Airspace, Basic VFR Weather Minimums" },
    { ...AIM, section: "Chapter 3, Section 1, 3-1-4: Basic VFR Weather Minimums" },
  ],
  steps: [
    {
      type: "concept",
      id: "why-weather-minimums",
      title: "Why VFR has weather minimums",
      body: [
        "Flying under **visual flight rules (VFR)** means you avoid other aircraft, terrain and obstacles by looking outside. That only works when you can see far enough ahead and when other pilots can see you. So the rules set **VFR weather minimums**: the worst weather in which VFR flight is allowed.",
        "Each minimum has two parts. **Flight visibility** is how far ahead you can see from the cockpit in flight, measured in **statute miles (SM)**. It is the distance at which you can pick out prominent unlighted objects by day and lighted objects by night. **Distance from clouds** is how far you must stay below, above and to the side of any cloud.",
        "Aircraft flying under **instrument flight rules (IFR)** may fly inside clouds. Keeping a set distance from clouds gives you and those pilots time to see each other if one of them comes out. The exact numbers depend on the class of airspace and your altitude.",
      ],
      visual: {
        name: "airspace-profile",
        props: { showLabels: true },
        alt: "Side view of the airspace classes, not to scale, with Class B, C and D around airports, Class E above them, Class G beneath and Class A from 18,000 ft MSL.",
      },
      callouts: [
        {
          kind: "simplified",
          title: "About our airspace drawing",
          text: "The airspace pictures in this app are fictional teaching drawings, not to scale and not real charts. Use them to learn the ideas, never for navigation.",
        },
        {
          kind: "safety",
          title: "Minimums are not targets",
          text: "These are the lowest legal values, not safe goals. Many flight schools and instructors set higher personal minimums, especially for new pilots.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as5-flight-visibility",
        format: "multiple-choice",
        conceptIds: ["vfr-visibility"],
        prompt: "In the VFR weather minimums, what does flight visibility mean?",
        options: [
          { id: "forward", text: "How far ahead you can see prominent objects from the cockpit while flying" },
          {
            id: "ceiling",
            text: "The height of the lowest broken or overcast cloud layer above the ground",
            feedback: "That is the ceiling. It is a height, while visibility is a distance you can see ahead.",
          },
          {
            id: "clouds",
            text: "How far you must stay away from clouds",
            feedback: "Distance from clouds is the second, separate part of each minimum.",
          },
          {
            id: "ground",
            text: "How far a weather observer on the ground can see",
            feedback: "That is ground visibility, reported at the surface. Flight visibility is measured from the cockpit in flight.",
          },
        ],
        answer: "forward",
        explanation:
          "Flight visibility is the average distance ahead, from the cockpit in flight, at which you can see and identify prominent objects. It is measured in statute miles.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "class-b-c-d-e",
      title: "Classes B, C, D and E below 10,000 feet",
      body: [
        "In **Class B** airspace you need **3 SM** flight visibility and must stay **clear of clouds**.",
        "In **Class C**, **Class D** and **Class E below 10,000 ft MSL**, you need **3 SM** flight visibility and must stay **500 ft below**, **1,000 ft above** and **2,000 ft horizontally** from clouds. Many pilots remember this as **3-152**: 3 miles, 1,000 above, 500 below, 2,000 horizontal.",
        "**Class A**, from 18,000 ft MSL upward, has no VFR minimums at all. Every flight there operates under IFR.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Cruising under a cloud layer",
          text: "You are flying VFR in Class E at 5,500 ft MSL. Clouds ahead have bases at 5,800 ft MSL. To stay 500 ft below them, you must descend to 5,300 ft MSL or lower before you reach them.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as5-identify-clear-of-clouds",
        format: "identify",
        conceptIds: ["cloud-clearance"],
        prompt: "Select the airspace where VFR pilots need 3 SM flight visibility and only have to stay clear of clouds.",
        visual: {
          name: "airspace-profile",
          props: { showLabels: false },
          alt: "Side view of the airspace classes with the class letters hidden. Each area can be selected.",
        },
        answer: "class-b",
        explanation:
          "Class B needs 3 SM and clear of clouds. Class C, D and E below 10,000 ft MSL also need 3 SM, but add 500 ft below, 1,000 ft above and 2,000 ft horizontal. Class G near the ground by day needs only 1 SM, clear of clouds.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "above-10000",
      title: "At or above 10,000 feet MSL",
      body: [
        "At or above **10,000 ft MSL** in **Class E**, the minimums grow: **5 SM** flight visibility, and **1,000 ft below**, **1,000 ft above** and **1 SM horizontally** from clouds.",
        "Higher up, many airplanes fly faster, so two aircraft can close on each other more quickly. The bigger numbers give pilots more time to see and avoid each other.",
      ],
      callouts: [
        {
          kind: "note",
          title: "MSL, not AGL",
          text: "The 10,000 ft line is measured above mean sea level (MSL), not above the ground. Over high mountains you can reach 10,000 ft MSL while still fairly close to the terrain below.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as5-visibility-11500",
        format: "numeric",
        conceptIds: ["vfr-visibility"],
        prompt:
          "You plan to cruise VFR at 11,500 ft MSL in Class E airspace. What is the minimum flight visibility? Enter a number of statute miles.",
        given: [
          { label: "Altitude", value: "11,500 ft MSL" },
          { label: "Airspace", value: "Class E" },
        ],
        answer: 5,
        tolerance: 0,
        unit: "SM",
        explanation:
          "At or above 10,000 ft MSL in Class E, VFR needs 5 SM flight visibility, plus 1,000 ft below, 1,000 ft above and 1 SM horizontally from clouds.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "class-g-day-night",
      title: "Class G by day and by night",
      body: [
        "**Class G** is uncontrolled airspace, but it still has VFR minimums. They change with your height above the ground and with **day or night**. In the regulations, night runs from the end of evening civil twilight to the beginning of morning civil twilight.",
        "At **1,200 ft AGL or less**, whatever the MSL altitude: by **day**, **1 SM** and **clear of clouds**. At **night**, **3 SM** and **500 ft below, 1,000 ft above, 2,000 ft horizontal**. One exception: at night, an airplane in an airport traffic pattern within 1/2 mile of the runway may fly clear of clouds with at least **1 SM** visibility.",
        "**More than 1,200 ft AGL but below 10,000 ft MSL**: **1 SM** by day or **3 SM** at night, with **500 ft below, 1,000 ft above, 2,000 ft horizontal** either way. **More than 1,200 ft AGL and at or above 10,000 ft MSL**: **5 SM** and **1,000 ft below, 1,000 ft above, 1 SM horizontal**, day or night.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Same place, different minimums",
          text: "At 900 ft AGL in Class G, a day flight needs 1 SM and clear of clouds. Fly the same spot after dark and you need 3 SM plus the 500, 1,000 and 2,000 ft cloud distances, unless you are in the traffic pattern within 1/2 mile of the runway.",
        },
        {
          kind: "simplified",
          text: "Helicopters have their own, lower Class G minimums. This course covers airplanes.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as5-match-minimums",
        format: "match",
        conceptIds: ["cloud-clearance", "vfr-visibility", "class-g-minimums"],
        prompt: "Match each place with its VFR minimums.",
        pairs: [
          { id: "class-b", term: "Class B", definition: "3 SM and clear of clouds" },
          { id: "class-d", term: "Class D", definition: "3 SM; 500 ft below, 1,000 ft above, 2,000 ft horizontal" },
          {
            id: "class-e-high",
            term: "Class E at or above 10,000 ft MSL",
            definition: "5 SM; 1,000 ft below, 1,000 ft above, 1 SM horizontal",
          },
          { id: "class-g-day", term: "Class G by day, 1,200 ft AGL or less", definition: "1 SM and clear of clouds" },
        ],
        explanation:
          "Clear of clouds appears twice, but with different visibility: 3 SM in Class B and 1 SM in low Class G by day. The 3-152 numbers cover Class C, D and E below 10,000 ft MSL, and the biggest numbers apply at or above 10,000 ft MSL.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "as5-classg-night-scenario",
        format: "scenario",
        conceptIds: ["class-g-minimums"],
        scenario:
          "Sam is flying cross-country at night in Class G airspace at 1,000 ft AGL, far from any airport. Flight visibility is 2 SM, and he is staying clear of clouds. He remembers that Class G near the ground needs only 1 SM and clear of clouds.",
        prompt: "Is Sam meeting the VFR weather minimums?",
        options: [
          {
            id: "no-night",
            text: "No. At night he needs 3 SM, plus 500 ft below, 1,000 ft above and 2,000 ft horizontal from clouds",
          },
          {
            id: "yes-day-rule",
            text: "Yes, because Class G at or below 1,200 ft AGL needs only 1 SM and clear of clouds",
            feedback: "That is the day minimum. At night the same airspace needs 3 SM and the 500, 1,000 and 2,000 ft cloud distances.",
          },
          {
            id: "yes-uncontrolled",
            text: "Yes, because Class G is uncontrolled, so no minimums apply",
            feedback: "Class G is uncontrolled, but the VFR weather minimums still apply there.",
          },
          {
            id: "yes-pattern",
            text: "Yes, because the night traffic pattern exception allows 1 SM",
            feedback: "That exception covers only an airport traffic pattern within 1/2 mile of the runway. Sam is cruising far from any airport.",
          },
        ],
        answer: "no-night",
        explanation:
          "Low Class G minimums are 1 SM and clear of clouds only by day. At night they rise to 3 SM with 500 ft below, 1,000 ft above and 2,000 ft horizontal, so 2 SM is not enough for Sam.",
        difficulty: 3,
      },
    },
    {
      type: "interactive",
      id: "explore-vfr-minimums",
      title: "Explore the minimums",
      widget: "airspace-explorer",
      body: [
        "Put the airplane in **Class G below 1,200 ft AGL** and read the panel. Then flip the **day/night switch** and see how the visibility and cloud distances change.",
        "Next, climb into the **Class E** above it and compare the minimums. Then move sideways into **Class D**, **Class C** and **Class B**, and check what it takes to enter each one. Finally, climb through **10,000 ft MSL** in Class E and watch the numbers grow.",
        "The explorer shows a fictional example area that is not to scale. It is a teaching tool, never a tool for navigation.",
      ],
    },
    {
      type: "concept",
      id: "surface-area-rules",
      title: "Ceiling and visibility at controlled airports",
      body: [
        "Some airports sit inside controlled airspace that reaches all the way down to the ground, called a **surface area**. Class B, C and D airspace start at the surface around their main airports, and some airports have a Class E surface area. Two extra VFR rules apply there.",
        "First, the **ceiling** is the height above the ground of the lowest cloud layer reported as **broken** or **overcast**, or of an obscuration. Inside a surface area, you may not fly VFR **beneath the ceiling** when the ceiling is **less than 1,000 ft**.",
        "Second, to **take off, land or enter the traffic pattern** under VFR inside a surface area, the **ground visibility** reported at the airport must be at least **3 SM**. If no ground visibility is reported, your **flight visibility** must be at least 3 SM.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Example weather, not real",
          text: "Alder Field, a fictional towered airport in Class D airspace, reports an overcast layer at 800 ft and 10 SM visibility. The visibility is excellent, but the ceiling is below 1,000 ft, so a pilot may not depart or arrive there under basic VFR.",
        },
        {
          kind: "note",
          title: "Special VFR",
          text: "With an ATC clearance, a pilot may fly special VFR inside a surface area below 10,000 ft MSL with at least 1 SM flight visibility, staying clear of clouds. Taking off or landing needs 1 SM ground visibility, or flight visibility if none is reported. Between sunset and sunrise it also takes a pilot qualified for instrument flight and an airplane equipped for it.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as5-surface-visibility-tf",
        format: "true-false",
        conceptIds: ["surface-area-vfr"],
        prompt:
          "An airport inside a Class D surface area reports 2 SM ground visibility. Under basic VFR, a pilot may still land there as long as the airplane stays clear of clouds.",
        answer: false,
        explanation:
          "False. Under basic VFR, landing inside a surface area needs at least 3 SM ground visibility. With 2 SM, the pilot would need a special VFR clearance from ATC, or would have to land somewhere else.",
        difficulty: 2,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "as5-p-classg-day-tf",
      format: "true-false",
      conceptIds: ["class-g-minimums"],
      prompt: "By day in Class G airspace at 800 ft AGL, an airplane may fly VFR with 1 SM flight visibility while staying clear of clouds.",
      answer: true,
      explanation:
        "True. By day, Class G at 1,200 ft AGL or less needs only 1 SM and clear of clouds. At night the same spot would need 3 SM and the 500, 1,000 and 2,000 ft cloud distances.",
      difficulty: 1,
    },
    {
      id: "as5-p-class-b-clouds",
      format: "multiple-choice",
      conceptIds: ["cloud-clearance"],
      prompt: "What distance from clouds does VFR flight in Class B airspace require?",
      options: [
        { id: "clear", text: "Clear of clouds" },
        {
          id: "3-152",
          text: "500 ft below, 1,000 ft above, 2,000 ft horizontal",
          feedback: "Those distances apply in Class C, D and E below 10,000 ft MSL.",
        },
        {
          id: "high",
          text: "1,000 ft below, 1,000 ft above, 1 SM horizontal",
          feedback: "Those larger distances apply in Class E at or above 10,000 ft MSL.",
        },
        {
          id: "none",
          text: "None, because ATC is watching every aircraft",
          feedback: "VFR pilots in Class B must still stay out of clouds.",
        },
      ],
      answer: "clear",
      explanation: "Class B needs 3 SM flight visibility and clear of clouds. It is the only controlled airspace with such a simple cloud rule.",
      difficulty: 1,
    },
    {
      id: "as5-p-cloud-base",
      format: "numeric",
      conceptIds: ["cloud-clearance"],
      prompt:
        "You are flying VFR in Class E airspace below 10,000 ft MSL. A layer of clouds ahead has its base at 4,500 ft MSL. What is the highest altitude at which you can pass beneath it and still meet the VFR cloud distance? Enter feet MSL.",
      given: [
        { label: "Airspace", value: "Class E, below 10,000 ft MSL" },
        { label: "Cloud base", value: "4,500 ft MSL" },
      ],
      answer: 4000,
      tolerance: 0,
      unit: "ft MSL",
      explanation:
        "Class E below 10,000 ft MSL needs 500 ft below clouds. 4,500 minus 500 = 4,000 ft MSL. Flying any higher would put you too close to the cloud base.",
      difficulty: 2,
    },
    {
      id: "as5-p-order-visibility",
      format: "order",
      conceptIds: ["vfr-visibility", "class-g-minimums"],
      prompt: "Put these places in order of required VFR flight visibility, from smallest to largest.",
      items: [
        { id: "class-g-day", text: "Class G by day at 800 ft AGL" },
        { id: "class-d", text: "Class D" },
        { id: "class-e-high", text: "Class E at 12,500 ft MSL" },
      ],
      explanation:
        "Low Class G by day needs 1 SM, Class D needs 3 SM, and Class E at or above 10,000 ft MSL needs 5 SM.",
      difficulty: 2,
    },
    {
      id: "as5-p-low-ceiling-scenario",
      format: "scenario",
      conceptIds: ["surface-area-vfr"],
      scenario:
        "Example weather, not real: Granite City, a fictional airport in Class C airspace, reports an overcast ceiling at 900 ft and 6 SM visibility. Maya wants to take off under VFR and practice in the local area.",
      prompt: "What should Maya do?",
      options: [
        { id: "wait-or-svfr", text: "Wait until the ceiling is at least 1,000 ft, or ask ATC for a special VFR clearance" },
        {
          id: "go-visibility",
          text: "Go, because 6 SM is well above the 3 SM visibility minimum",
          feedback: "The visibility is fine, but the ceiling is below 1,000 ft. Both rules apply inside a surface area.",
        },
        {
          id: "go-under",
          text: "Go, and simply stay 500 ft below the clouds",
          feedback: "Inside a surface area, VFR flight beneath a ceiling lower than 1,000 ft is not allowed, whatever your cloud distance.",
        },
        {
          id: "go-day",
          text: "Go, because the ceiling rule applies only at night",
          feedback: "The 1,000 ft ceiling rule applies by day and by night.",
        },
      ],
      answer: "wait-or-svfr",
      explanation:
        "Inside a surface area, basic VFR beneath the clouds needs a ceiling of at least 1,000 ft. With a 900 ft ceiling, Maya can wait for better weather or request special VFR, which needs an ATC clearance.",
      difficulty: 3,
    },
    {
      id: "as5-p-takeoff-visibility",
      format: "multiple-choice",
      conceptIds: ["surface-area-vfr"],
      prompt: "Under basic VFR, what visibility do you need to take off from an airport inside a Class D surface area?",
      options: [
        { id: "3sm", text: "At least 3 SM ground visibility, or 3 SM flight visibility if no ground visibility is reported" },
        {
          id: "1sm",
          text: "At least 1 SM, as long as you stay clear of clouds",
          feedback: "That is closer to special VFR, which needs an ATC clearance. Basic VFR needs 3 SM.",
        },
        {
          id: "5sm",
          text: "At least 5 SM",
          feedback: "5 SM is the minimum at or above 10,000 ft MSL, not for leaving an airport.",
        },
        {
          id: "personal",
          text: "Whatever visibility the pilot feels comfortable with",
          feedback: "Personal judgment matters, but the rules set a 3 SM minimum here.",
        },
      ],
      answer: "3sm",
      explanation:
        "To take off, land or enter the traffic pattern under VFR inside a surface area, the airport needs at least 3 SM ground visibility. If none is reported, the pilot's flight visibility must be at least 3 SM.",
      difficulty: 2,
    },
  ],
};

export default lesson;
