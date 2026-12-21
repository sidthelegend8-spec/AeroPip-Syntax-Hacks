import { ACS_PRIVATE, AIM, PHAK, cfr14 } from "../../references";

const lesson = {
  id: "airspace-review",
  subjectId: "airspace",
  order: 10,
  title: "Airspace and Airports Review",
  summary: "Test yourself on everything in Airspace and Airports.",
  objective:
    "Recall and apply the key ideas of the course, from the airspace classes and their entry rules to weather minimums, runway markings, signs, lights, the traffic pattern and radio procedures.",
  estimatedMinutes: 12,
  isReview: true,
  concepts: [],
  references: [
    { ...PHAK, section: "Chapter 14: Airport Operations; Chapter 15: Airspace" },
    { ...AIM, section: "Chapter 2: Aeronautical Lighting and Other Airport Visual Aids; Chapter 3: Airspace; Chapter 4, Section 3: Airport Operations" },
    cfr14("91.155", "Basic VFR weather minimums"),
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task E: National Airspace System" },
  ],
  steps: [
    {
      type: "concept",
      id: "how-this-review-works",
      title: "How this review works",
      body: [
        "This review mixes questions from every lesson in Airspace and Airports. Some are about the sky: the airspace classes, special use airspace and weather minimums. Others are about the airport: markings, signs, lights, the traffic pattern and the radio.",
        "The questions start easy and get harder as you go. Read each explanation, even when you get the answer right.",
      ],
      callouts: [
        {
          kind: "note",
          text: "All airports, frequencies and weather in this review come from PilotPip's fictional training area. They are practice data, not real airport or weather information.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as10-uncontrolled-class",
        format: "multiple-choice",
        conceptIds: ["controlled-uncontrolled", "airspace-classes"],
        prompt: "Which airspace class is uncontrolled?",
        options: [
          { id: "class-g", text: "Class G" },
          {
            id: "class-e",
            text: "Class E",
            feedback: "Class E is controlled airspace, even though VFR pilots don't need to talk to ATC to fly in it.",
          },
          {
            id: "class-d",
            text: "Class D",
            feedback: "Class D is controlled airspace around an airport with an operating control tower.",
          },
        ],
        answer: "class-g",
        explanation:
          "Classes A, B, C, D and E are controlled airspace. Class G is the only uncontrolled class: ATC does not provide control there, but the VFR rules and weather minimums still apply.",
        difficulty: 1,
      },
    },
    {
      type: "question",
      question: {
        id: "as10-class-d-on-chart",
        format: "identify",
        conceptIds: ["class-d", "airspace-on-sectionals"],
        prompt: "Use the legend to find the Class D airspace on this chart excerpt. Tap it.",
        visual: {
          name: "airspace-chart",
          props: { showLabels: false, showLegend: true },
          alt: "Fictional chart excerpt with Class B, C, D and E airspace boundaries, a restricted area, a MOA and a legend.",
        },
        answer: "class-d",
        explanation:
          "Class D is drawn with a dashed blue line around an airport that has a control tower. Its ceiling is printed in a dashed box, in hundreds of feet MSL. Here it surrounds the fictional Alder Field.",
        difficulty: 1,
      },
    },
    {
      type: "question",
      question: {
        id: "as10-tfr-briefing",
        format: "multiple-choice",
        conceptIds: ["tfrs", "notam-check"],
        prompt: "Temporary flight restrictions (TFRs) can pop up with little warning. Where do you find out about them before a flight?",
        options: [
          { id: "notams", text: "In the NOTAMs, as part of your preflight briefing" },
          {
            id: "sectional",
            text: "On the sectional chart",
            feedback: "Sectional charts are updated only every 56 days, so they can't show a TFR that was issued yesterday.",
          },
          {
            id: "tower-after",
            text: "From the nearest control tower, after takeoff",
            feedback: "You need to know about a TFR before you fly. Finding out in the air may be too late.",
          },
        ],
        answer: "notams",
        explanation:
          "TFRs are issued as NOTAMs. Checking NOTAMs is part of the preflight action every pilot must take, and the FAA also shows active TFRs on an online map.",
        difficulty: 1,
      },
    },
    {
      type: "question",
      question: {
        id: "as10-runway-number",
        format: "numeric",
        conceptIds: ["runway-numbers"],
        prompt: "A runway points 087° magnetic. What number is painted at its end?",
        given: [{ label: "Runway heading", value: "087° magnetic" }],
        answer: 9,
        tolerance: 0,
        unit: "runway number",
        explanation:
          "Round the magnetic heading to the nearest 10 degrees and drop the last zero: 087° rounds to 090°, so the runway is Runway 9. The other end, pointing 267°, is Runway 27.",
        difficulty: 1,
      },
    },
    {
      type: "question",
      question: {
        id: "as10-class-b-words",
        format: "scenario",
        conceptIds: ["class-b-entry"],
        scenario:
          "You are flying VFR toward the fictional Lakeport Class B. You call Lakeport Approach, and the controller answers: \"Cessna 4 Kilo Papa, radar contact, maintain VFR.\"",
        prompt: "May you now fly into the Class B?",
        options: [
          {
            id: "no-clearance",
            text: "No. You need to hear a clearance, such as \"cleared through Bravo airspace\"",
          },
          {
            id: "radar-contact",
            text: "Yes. \"Radar contact\" means ATC is watching you, so you may enter",
            feedback: "Radar contact only means the controller sees you on radar. It is not permission to enter.",
          },
          {
            id: "call-sign",
            text: "Yes. The controller used your call sign, so two-way radio contact is set up",
            feedback: "That rule is for Class C and D. Class B needs an actual clearance.",
          },
        ],
        answer: "no-clearance",
        explanation:
          "Class B is the only class where a VFR pilot needs an ATC clearance to enter. (VFR flights are not allowed in Class A at all.) Until you hear words like \"cleared through Bravo airspace\", stay outside it.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "as10-class-c-call-sign",
        format: "true-false",
        conceptIds: ["class-c"],
        prompt:
          "You call Granite City Approach before entering its Class C. The controller replies, \"Aircraft calling Granite City Approach, stand by.\" You may now enter the Class C.",
        answer: false,
        explanation:
          "To enter Class C you need two-way radio communication, and that means the controller answers using your call sign. \"Aircraft calling, stand by\" leaves out your call sign, so you must stay outside until the controller answers with your call sign.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "as10-restricted-active",
        format: "scenario",
        conceptIds: ["prohibited-restricted"],
        scenario:
          "Your planned route crosses the fictional restricted area R-1001. Your briefing says it is active today.",
        prompt: "What should you do?",
        options: [
          { id: "permission-or-around", text: "Fly around it, unless the controlling agency gives you permission to cross" },
          {
            id: "caution",
            text: "Cross it, but watch carefully for military aircraft",
            feedback: "That is the advice for a MOA. An active restricted area needs permission first.",
          },
          {
            id: "above-500",
            text: "Cross it if you stay above 500 ft above the ground",
            feedback: "No altitude rule like that applies. A restricted area has its own floor and ceiling, and you need permission while it's active.",
          },
        ],
        answer: "permission-or-around",
        explanation:
          "Restricted areas can contain hazards you can't see, such as artillery firing. While one is active you may enter only with permission from the controlling agency; otherwise plan your route around it.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "as10-hold-short-crossing",
        format: "scenario",
        conceptIds: ["hold-short-markings", "ground-and-tower"],
        scenario:
          "At a towered airport, Ground tells you: \"Taxi to Runway 27 via taxiway Bravo.\" On the way, taxiway Bravo crosses Runway 4, and you reach its hold-short markings.",
        prompt: "What do you do?",
        options: [
          { id: "stop-ask", text: "Stop before the markings and wait for a clearance to cross Runway 4" },
          {
            id: "cross",
            text: "Cross Runway 4. Your taxi clearance to Runway 27 includes it",
            feedback: "A taxi instruction never lets you cross a runway on the way. Each crossing needs its own clearance.",
          },
          {
            id: "look-cross",
            text: "Look both ways, and cross if no one is landing",
            feedback: "That's what you'd do at a non-towered airport. At a towered airport you need ATC's clearance.",
          },
        ],
        answer: "stop-ask",
        explanation:
          "At a towered airport you need an explicit clearance to cross or enter any runway. Stop with your whole airplane before the solid lines of the hold-short markings and wait to hear \"cross Runway 4\".",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "as10-sign-colors",
        format: "match",
        conceptIds: ["mandatory-signs", "guidance-signs"],
        prompt: "Match each airport sign to what it tells you.",
        pairs: [
          { id: "red", term: "White text on a red sign", definition: "A mandatory instruction, such as a runway holding position" },
          { id: "black-yellow", term: "Yellow text on a black sign", definition: "The taxiway or runway you are on now" },
          { id: "yellow-black", term: "Black text on a yellow sign", definition: "Which way to turn to reach a taxiway or place" },
          { id: "white-black", term: "A white number on a black sign", definition: "Thousands of feet of runway left" },
        ],
        explanation:
          "Red signs are orders: don't go past them without permission. Black location signs tell you where you are, yellow direction and destination signs tell you where to go, and distance remaining signs count down the runway in thousands of feet.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "as10-papi-low",
        format: "multiple-choice",
        conceptIds: ["approach-slope-lights"],
        prompt: "On final approach you see four red lights on the PAPI beside the runway. What does that mean?",
        options: [
          { id: "too-low", text: "You are well below the glide path" },
          {
            id: "on-path",
            text: "You are right on the glide path",
            feedback: "On the glide path a PAPI shows two white and two red lights.",
          },
          {
            id: "too-high",
            text: "You are well above the glide path",
            feedback: "Well above the path, all four lights turn white.",
          },
        ],
        answer: "too-low",
        explanation:
          "A PAPI shows two white and two red lights when you are on the glide path. More white means you are high, and more red means you are low. All four red means you are well below the path and need to correct right away.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "as10-pattern-order",
        format: "order",
        conceptIds: ["pattern-legs", "pattern-entry-exit"],
        prompt: "You are arriving at a non-towered airport using the recommended entry. Put the parts of your arrival in order.",
        items: [
          { id: "entry-45", text: "Join on a 45 degree angle toward the downwind leg" },
          { id: "downwind", text: "Fly the downwind leg, opposite to the landing direction" },
          { id: "base", text: "Turn onto the base leg" },
          { id: "final", text: "Turn onto final approach and line up with the runway" },
        ],
        explanation:
          "The recommended arrival joins downwind on a 45 degree angle, abeam the middle of the runway and at pattern altitude. From downwind you turn base, then final.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "as10-ceiling-surface-area",
        format: "scenario",
        conceptIds: ["surface-area-vfr", "vfr-visibility"],
        scenario:
          "You want to fly VFR in the traffic pattern at the fictional Alder Field, inside its Class D. Example weather: visibility 6 statute miles, ceiling 800 ft broken.",
        prompt: "May you fly VFR in the pattern?",
        options: [
          {
            id: "no-ceiling",
            text: "No. The ceiling must be at least 1,000 ft, unless ATC gives you a special VFR clearance",
          },
          {
            id: "yes-visibility",
            text: "Yes. 6 miles is more than the 3 miles of visibility you need",
            feedback: "The visibility is fine, but in a surface area there is also a ceiling rule.",
          },
          {
            id: "yes-500",
            text: "Yes, if you stay 500 ft below the clouds",
            feedback: "Staying 500 ft below an 800 ft ceiling would put your pattern at 300 ft. In a surface area you also need a 1,000 ft ceiling.",
          },
        ],
        answer: "no-ceiling",
        explanation:
          "Inside the surface area of Class B, C, D or E airspace, VFR needs a ceiling of at least 1,000 ft as well as 3 miles of visibility. With an 800 ft ceiling, you would need a special VFR clearance from ATC.",
        difficulty: 3,
      },
    },
    {
      type: "question",
      question: {
        id: "as10-vfr-minimums-match",
        format: "match",
        conceptIds: ["vfr-visibility", "cloud-clearance", "class-g-minimums"],
        prompt: "Match each place to its basic VFR weather minimums.",
        pairs: [
          { id: "class-b", term: "Class B", definition: "3 SM visibility, clear of clouds" },
          {
            id: "class-d",
            term: "Class D",
            definition: "3 SM visibility; 500 ft below, 1,000 ft above, 2,000 ft sideways from clouds",
          },
          {
            id: "class-e-high",
            term: "Class E at or above 10,000 ft MSL",
            definition: "5 SM visibility; 1,000 ft below, 1,000 ft above, 1 SM sideways from clouds",
          },
          {
            id: "class-g-low",
            term: "Class G by day, 1,200 ft above the ground or lower",
            definition: "1 SM visibility, clear of clouds",
          },
        ],
        explanation:
          "Class B is the only controlled class where clear of clouds is enough, because ATC separates everyone in it. Class C, D and lower Class E use 3 SM with 500, 1,000 and 2,000 ft. High up, where airplanes fly faster, the numbers grow to 5 SM and 1,000, 1,000 and 1 SM. Low Class G by day needs only 1 SM and clear of clouds.",
        difficulty: 3,
      },
    },
    {
      type: "question",
      question: {
        id: "as10-wake-landing",
        format: "multiple-choice",
        conceptIds: ["wake-turbulence"],
        prompt: "You are landing behind a large jet that just landed on the same runway. How do you avoid its wake turbulence?",
        options: [
          { id: "beyond", text: "Stay above its flight path and land beyond the point where it touched down" },
          {
            id: "before",
            text: "Stay below its flight path and land before its touchdown point",
            feedback: "Wake vortices sink, so flying below the jet's path puts you right in them.",
          },
          {
            id: "fast",
            text: "Fly faster than normal so the wake can't catch you",
            feedback: "Extra speed doesn't help. Avoiding the area where the vortices are is what keeps you safe.",
          },
        ],
        answer: "beyond",
        explanation:
          "A jet makes wake vortices until its wheels touch the runway, and they sink below its path. Stay at or above its path and touch down past its touchdown point, where it has stopped making them.",
        difficulty: 3,
      },
    },
  ],
};

export default lesson;
