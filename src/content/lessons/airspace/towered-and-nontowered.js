import { AC_90_66, AIM, PHAK, cfr14 } from "../../references";

const lesson = {
  id: "towered-and-nontowered",
  subjectId: "airspace",
  order: 9,
  title: "Towered and Non-Towered Airports",
  summary: "Talk your way in and out of any airport: self-announce on the CTAF, use ATIS, ground and tower, read light gun signals and avoid wake turbulence.",
  objective:
    "Make self-announced calls on the CTAF at an airport without an operating tower, use ATIS, explain what ground control and the tower each handle, interpret ATC light gun signals on the ground and in the air, and describe how to avoid wake turbulence when landing or departing behind a larger airplane.",
  estimatedMinutes: 11,
  concepts: [
    {
      id: "ctaf-self-announce",
      label: "CTAF and self-announcing",
      description:
        "At airports without an operating tower, pilots announce their position and intentions on the CTAF, which may be a UNICOM, MULTICOM or tower frequency.",
    },
    {
      id: "atis",
      label: "ATIS",
      description:
        "ATIS is a recorded broadcast of weather, the runway in use and other routine information, identified by a phonetic letter that pilots report on first contact.",
    },
    {
      id: "ground-and-tower",
      label: "Ground and tower control",
      description:
        "At a towered airport, ground control gives taxi instructions on the movement area, and the tower clears takeoffs and landings; every runway crossing needs an explicit clearance.",
    },
    {
      id: "light-gun-signals",
      label: "Light gun signals",
      description:
        "Steady and flashing red, green and white lights from the tower approve or refuse a pilot's next move when radio contact is lost, with meanings set by 14 CFR 91.125.",
    },
    {
      id: "wake-turbulence",
      label: "Wake turbulence",
      description:
        "Wingtip vortices trail every wing that makes lift; they are strongest behind heavy, clean, slow airplanes, sink and drift with the wind, and are avoided by staying at or above a larger airplane's path.",
    },
  ],
  references: [
    {
      ...PHAK,
      section: "Chapter 14: Airport Operations (Towered and Nontowered Airports; ATIS; Radio Communications; Wake Turbulence)",
    },
    {
      ...AIM,
      section: "Chapter 4, Section 1: Services Available to Pilots (4-1-9, 4-1-13)",
      url: "https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_1.html",
    },
    {
      ...AIM,
      section: "Chapter 4, Section 3: Airport Operations (4-3-2, 4-3-13, 4-3-14, 4-3-18)",
      url: "https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_3.html",
    },
    {
      ...AIM,
      section: "Chapter 7, Section 4: Wake Turbulence",
      url: "https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap7_section_4.html",
    },
    { ...AC_90_66, section: "Paragraphs 9 and 10: General operating practices and communications procedures" },
    cfr14("91.125", "ATC light signals"),
    cfr14("91.126", "Operating on or in the vicinity of an airport in Class G airspace"),
    cfr14("91.127", "Operating on or in the vicinity of an airport in Class E airspace"),
  ],
  steps: [
    {
      type: "concept",
      id: "ctaf-self-announce",
      title: "No tower? Talk to each other",
      body: [
        "At an airport **without an operating control tower**, no one controls the traffic. Pilots keep each other informed by announcing where they are and what they plan to do on one shared frequency, the **Common Traffic Advisory Frequency (CTAF)**. This is called **self-announcing**.",
        "The CTAF may be a **UNICOM** frequency, the **MULTICOM** frequency **122.9** (used where there is no tower, FSS or UNICOM), or the **tower frequency** at an airport whose tower is closed. **UNICOM** is a **non-government** radio station that may give you the wind and the recommended runway if you ask.",
        "Inbound, listen on the CTAF from about **10 miles** out and report your position then, and again **entering downwind**, on **base**, on **final** and when **clear of the runway**. Outbound, call before you taxi and before you taxi onto the runway. Say the **airport name at the start and the end** of every call, because nearby airports may share the same frequency.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Sample calls at Birch Point",
          text: "Example only, at the fictional Birch Point, CTAF 122.8: 'Birch Point traffic, Skyhawk Eight Four Two Bravo, one zero miles south, three thousand five hundred, inbound for landing, Birch Point.' Later: 'Birch Point traffic, Skyhawk Eight Four Two Bravo, entering left downwind, Runway one eight, full stop, Birch Point.'",
        },
        {
          kind: "safety",
          title: "Keep looking outside",
          text: "Radios are not required at most non-towered airports, so some airplanes will not be heard at all. Self-announcing helps, but your eyes are the main defense. The phrase 'traffic in the area, please advise' is not a proper call; just say where you are and what you will do.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as9-order-ctaf-calls",
        format: "order",
        conceptIds: ["ctaf-self-announce"],
        prompt: "Arriving at a non-towered airport, put your self-announced calls in the order you make them.",
        items: [
          { id: "ten-miles", text: "About 10 miles out, with position, altitude and intentions" },
          { id: "downwind", text: "Entering downwind" },
          { id: "base", text: "On base" },
          { id: "final", text: "On final" },
          { id: "clear", text: "Clear of the runway" },
        ],
        explanation:
          "Report about 10 miles out, then entering downwind, on base, on final, and once clear of the runway. Each call starts and ends with the airport name.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "as9-closed-tower-scenario",
        format: "scenario",
        conceptIds: ["ctaf-self-announce"],
        scenario:
          "Ana is flying to Alder Field, a fictional airport with a part-time tower on 118.3, after the tower has closed for the night. Her Chart Supplement entry shows that 118.3 becomes the CTAF when the tower is closed.",
        prompt: "How should Ana handle the radio?",
        options: [
          { id: "self-announce", text: "Self-announce her position and intentions on 118.3, the CTAF" },
          {
            id: "wait-clearance",
            text: "Call the tower on 118.3 and wait for a landing clearance",
            feedback: "The tower is closed, so no one will clear her. She announces her own position and intentions instead.",
          },
          {
            id: "multicom",
            text: "Self-announce on 122.9, because that is always used at night",
            feedback: "122.9 is MULTICOM, used where there is no tower, FSS or UNICOM. Alder Field publishes its own CTAF.",
          },
          {
            id: "silent",
            text: "Stay silent, since nobody is controlling traffic",
            feedback: "No one controls traffic, which is exactly why radio-equipped pilots should announce themselves on the CTAF.",
          },
        ],
        answer: "self-announce",
        explanation:
          "When a part-time tower is closed, pilots use the CTAF listed for the airport, often the tower frequency, to self-announce. Ana treats Alder Field like any non-towered airport.",
        difficulty: 3,
      },
    },
    {
      type: "concept",
      id: "atis",
      title: "ATIS: the recorded briefing",
      body: [
        "Many busy airports record a repeating broadcast called **ATIS** (Automatic Terminal Information Service). It gives routine, **non-control** information: the wind, visibility, sky condition, temperature, dew point, **altimeter setting**, the **runway in use** and notes such as closed taxiways.",
        "Each recording has a **phonetic letter**, such as **Information Bravo**. When the recording is updated, usually every hour and sooner when conditions or runways change, the next letter takes over. Listen before you call ATC, then say that you **have information Bravo** on your first call. The controller then knows you have the current details and does not have to repeat them.",
        "Saying you **have numbers** is not the same thing. It means you heard only the wind, runway and altimeter setting, and it does not tell the controller you have the ATIS.",
      ],
      callouts: [
        {
          kind: "example",
          title: "A sample ATIS",
          text: "Example only, for the fictional Cedar Valley: 'Cedar Valley information Charlie. One six five four zulu. Wind zero four zero at eight. Visibility one zero. Temperature two two, dew point one zero. Altimeter three zero one two. Landing and departing Runway four. Advise on initial contact you have information Charlie.'",
        },
        {
          kind: "note",
          text: "ATIS never clears you to do anything. Clearances to taxi, take off and land still come from a controller.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as9-atis-initial-call",
        format: "multiple-choice",
        conceptIds: ["atis"],
        prompt: "The ATIS ends with 'Advise on initial contact you have information Delta.' What should you include in your first call to the controller?",
        options: [
          { id: "have-delta", text: "That you have information Delta" },
          {
            id: "have-numbers",
            text: "That you have numbers",
            feedback: "'Have numbers' means only wind, runway and altimeter. It does not tell the controller you have the ATIS.",
          },
          {
            id: "nothing",
            text: "Nothing about the ATIS; the controller can tell you listened",
            feedback: "The controller cannot know unless you say so, and would then have to repeat the information.",
          },
          {
            id: "read-back",
            text: "A read-back of the whole ATIS message",
            feedback: "Reading it all back would tie up the frequency. The letter code alone shows you have it.",
          },
        ],
        answer: "have-delta",
        explanation:
          "Repeating the letter code, for example 'with information Delta', tells the controller you have the current recording, so they can skip those details.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "ground-and-tower",
      title: "Ground control and the tower",
      body: [
        "At an airport with an operating control tower, you must establish **two-way radio contact** with the tower **before you enter its Class D airspace**, and keep it while you are there. (At the few towered airports without Class D, the rule is before you come within 4 NM of the airport, up to and including 2,500 ft AGL.) In practice, make your first call about 15 miles out.",
        "The tower splits the work. **Ground control** gives taxi instructions to aircraft and vehicles on the **movement area**: the runways, taxiways and other areas used for taxiing, takeoff and landing, but not ramps and parking areas. Call ground before you taxi and say where you are on the airport. The **tower** (also called local control) clears you to **take off** and to **land**.",
        "You need a clearance to taxi onto or **cross any runway**, and ATC gives an **explicit clearance** for every runway crossing. A taxi instruction to your departure runway takes you only to its hold line; it does not let you enter or cross that runway. Read back runway assignments, crossing clearances and hold short instructions.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Taxiing out at Cedar Valley",
          text: "Example only: 'Cedar Valley Ground, Skyhawk Eight Four Two Bravo, at the flight school ramp, ready to taxi, VFR to the north, with information Charlie.' Ground replies: 'Skyhawk Four Two Bravo, Runway four, taxi via Alpha.' Ground shortened the call sign, so now you can too. You read it back, taxi to the Runway 4 hold line, and call the tower when you are ready for takeoff.",
        },
        {
          kind: "note",
          title: "After landing",
          text: "Once you are clear of the runway, stay on the tower frequency until the tower tells you to contact ground.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as9-runway-crossing-tf",
        format: "true-false",
        conceptIds: ["ground-and-tower"],
        prompt:
          "At a towered airport, if your taxi route crosses a runway and the runway looks clear, you may cross it without any further instruction from ATC.",
        answer: false,
        explanation:
          "False. A clearance is needed before crossing any runway, and ATC issues an explicit clearance for every runway crossing. If you are not sure, stop at the hold line and ask.",
        difficulty: 2,
      },
    },
    {
      type: "interactive",
      id: "try-radio-practice",
      title: "Try it on the radio",
      widget: "radio-practice",
      body: [
        "Now make the calls yourself. Do mission 1, **First call**, and mission 2, **Taxi and hold short**. Tap phrases to build each call, then send it and read what comes back.",
        "The other missions cover takeoff, landing, an airport with **no tower** and what to do when something goes wrong. You can come back to them any time under Tools.",
        "These airports and airplanes are made up. Never send practice calls on a real radio.",
      ],
    },
    {
      type: "concept",
      id: "light-gun-signals",
      title: "Light gun signals",
      body: [
        "If your radio fails at a towered airport, the tower can still talk to you with a **light gun**, a bright, narrow beam of **red, green or white** light. The meanings are set by **14 CFR 91.125**, and they differ for aircraft **on the ground** and **in the air**.",
        "**Steady green**: on the ground, cleared for takeoff; in the air, cleared to land. **Flashing green**: on the ground, cleared to taxi; in the air, return for landing (a steady green will follow). **Steady red**: on the ground, stop; in the air, give way to other aircraft and continue circling.",
        "**Flashing red**: on the ground, taxi clear of the runway in use; in the air, airport unsafe, do not land. **Flashing white**: on the ground, return to your starting point on the airport; in the air, it has no meaning. **Alternating red and green**: exercise extreme caution, on the ground or in the air.",
        "Acknowledge in daylight by moving your ailerons or rudder (in the air, that means rocking your wings). At night, blink your landing or navigation lights.",
      ],
      callouts: [
        {
          kind: "example",
          title: "A quiet radio on downwind",
          text: "Your radio dies on downwind at Cedar Valley. You keep flying the pattern and watch the tower. A flashing green means return for landing, so you stay in the pattern. When a steady green follows, you are cleared to land.",
        },
        {
          kind: "simplified",
          text: "A rough guide: green gives permission, red means stop or keep away, and flashing white sends you back where you started. Still learn the full table, because steady and flashing signals mean different things.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as9-match-light-signals",
        format: "match",
        conceptIds: ["light-gun-signals"],
        prompt: "You are in flight near a towered airport with no radio. Match each light signal with its meaning.",
        pairs: [
          { id: "steady-green", term: "Steady green", definition: "Cleared to land" },
          { id: "flashing-green", term: "Flashing green", definition: "Return for landing" },
          { id: "steady-red", term: "Steady red", definition: "Give way to other aircraft and continue circling" },
          { id: "flashing-red", term: "Flashing red", definition: "Airport unsafe, do not land" },
          { id: "red-green", term: "Alternating red and green", definition: "Exercise extreme caution" },
        ],
        explanation:
          "In the air, steady green clears you to land and flashing green brings you back for landing. Steady red means keep circling and give way; flashing red means do not land at all. Alternating red and green is a general warning.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "wake-turbulence",
      title: "Wake turbulence",
      body: [
        "Every wing that makes lift leaves two spinning **wingtip vortices** behind it, from the moment the airplane rotates on takeoff until it touches down. Behind a larger airplane, they can roll a small airplane faster than its ailerons can correct.",
        "Vortices are strongest behind airplanes that are **heavy, clean** (gear and flaps up) and **slow**. They **sink** several hundred feet per minute and **drift with the wind**. Near the ground they spread sideways at 2 or 3 knots, so a light crosswind can hold one vortex over the runway, and a **light quartering tailwind** can push them forward into your touchdown zone. That wind calls for the most caution.",
        "**Landing behind a larger airplane**: stay **at or above** its approach path, note where it touched down, and **land beyond** that point. **Departing behind one**: note where it rotated, **rotate before** that point, and climb **above** its path until you can turn clear of its wake.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Following a jet into Cedar Valley",
          text: "A business jet lands ahead of you on Runway 4 at the fictional Cedar Valley and touches down near the 1,000 ft markings. You fly your final on or above its path and plan to touch down beyond that point, perhaps near the 1,500 ft markings, as long as enough runway remains to stop.",
        },
        {
          kind: "safety",
          title: "Avoiding the wake is your job",
          text: "A tower may warn 'caution wake turbulence', but whether or not you get a warning, you are expected to adjust your flight path. Avoid the area below and behind a larger airplane, especially close to the ground.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as9-wake-departure-scenario",
        format: "scenario",
        conceptIds: ["wake-turbulence"],
        scenario:
          "Chris is next for takeoff in a small trainer. A large twin-engine airplane has just departed the same runway, lifting off about halfway down it. The wind is light.",
        prompt: "How should Chris plan the takeoff?",
        options: [
          {
            id: "rotate-before",
            text: "Lift off before the point where the larger airplane rotated, then climb above its path",
          },
          {
            id: "rotate-after",
            text: "Lift off after the point where the larger airplane rotated, then stay low behind it",
            feedback: "Past its rotation point the vortices are already there, and staying low behind it keeps Chris in the sinking wake.",
          },
          {
            id: "no-vortices",
            text: "Take off normally; vortices only form when an airplane lands",
            feedback: "Vortices form whenever a wing makes lift, from rotation on takeoff to touchdown.",
          },
          {
            id: "follow-below",
            text: "Climb slowly below the larger airplane's path to keep it in sight",
            feedback: "Vortices sink, so the area below and behind a larger airplane is exactly where the wake is.",
          },
        ],
        answer: "rotate-before",
        explanation:
          "The larger airplane began making vortices when it rotated. Lifting off before that point and climbing above its flight path keeps Chris clear of the sinking wake.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "as9-p-flashing-red-ground",
      format: "multiple-choice",
      conceptIds: ["light-gun-signals"],
      prompt: "You are taxiing with a dead radio at a towered airport when the tower points a flashing red light at you. What should you do?",
      options: [
        { id: "clear-runway", text: "Taxi clear of the runway in use" },
        {
          id: "stop",
          text: "Stop where you are",
          feedback: "Stop is a steady red signal. Flashing red on the ground means taxi clear of the runway in use.",
        },
        {
          id: "return",
          text: "Return to your starting point on the airport",
          feedback: "That is flashing white.",
        },
        {
          id: "takeoff",
          text: "Take off",
          feedback: "Only a steady green clears an aircraft on the ground for takeoff.",
        },
      ],
      answer: "clear-runway",
      explanation:
        "On the ground, flashing red means taxi clear of the runway in use. In the air, the same signal means the airport is unsafe and you must not land.",
      difficulty: 2,
    },
    {
      id: "as9-p-wake-strongest-tf",
      format: "true-false",
      conceptIds: ["wake-turbulence"],
      prompt: "Wake turbulence is strongest behind an airplane that is heavy, slow and flying with its gear and flaps up.",
      answer: true,
      explanation:
        "True. Weight and slow speed strengthen the vortices, and a clean wing lets them last longer, so heavy, clean and slow is the worst case.",
      difficulty: 1,
    },
    {
      id: "as9-p-match-services",
      format: "match",
      conceptIds: ["atis", "ground-and-tower", "ctaf-self-announce"],
      prompt: "Match each radio service with what it does.",
      pairs: [
        { id: "atis", term: "ATIS", definition: "A recorded broadcast of weather and the runway in use" },
        { id: "ground", term: "Ground control", definition: "Taxi instructions on the movement area" },
        { id: "tower", term: "Tower", definition: "Clearances to take off and land" },
        { id: "ctaf", term: "CTAF", definition: "The shared frequency for self-announcing without an operating tower" },
        { id: "unicom", term: "UNICOM", definition: "A non-government station that may give wind and runway information" },
      ],
      explanation:
        "ATIS informs, ground and tower control traffic at towered airports, and the CTAF and UNICOM serve airports without an operating tower.",
      difficulty: 2,
    },
    {
      id: "as9-p-atis-contents",
      format: "multiple-choice",
      conceptIds: ["atis"],
      prompt: "Which of these would you expect to hear on an ATIS broadcast?",
      options: [
        { id: "weather-runway", text: "The wind, the altimeter setting and the runway in use" },
        {
          id: "takeoff-clearance",
          text: "Your clearance for takeoff",
          feedback: "ATIS carries only non-control information. Takeoff clearances come from the tower.",
        },
        {
          id: "taxi-route",
          text: "Your personal taxi route",
          feedback: "Taxi instructions come from ground control, addressed to your airplane.",
        },
        {
          id: "traffic",
          text: "The live position of every airplane in the pattern",
          feedback: "ATIS is a recording, so it cannot give live traffic positions.",
        },
      ],
      answer: "weather-runway",
      explanation:
        "ATIS repeats routine information such as wind, visibility, sky condition, altimeter setting and the runway in use, so controllers do not have to read it to every pilot.",
      difficulty: 1,
    },
    {
      id: "as9-p-wake-wind",
      format: "multiple-choice",
      conceptIds: ["wake-turbulence"],
      prompt: "A large airplane has just landed ahead of you. Which wind calls for the most caution about its vortices lingering in your touchdown zone?",
      options: [
        { id: "quartering-tail", text: "A light quartering tailwind" },
        {
          id: "strong-head",
          text: "A strong, gusty headwind",
          feedback: "Gusty wind is turbulent, and turbulence breaks vortices up faster. The FAA's worst cases are light winds, which let vortices linger.",
        },
        {
          id: "strong-cross",
          text: "A strong direct crosswind",
          feedback: "It is light winds that worry the FAA: a light crosswind of 1 to 5 knots can hold one vortex over the touchdown zone, and a light quartering tailwind can push both forward.",
        },
        {
          id: "calm-not",
          text: "None; vortices stay where the airplane was",
          feedback: "Vortices sink and drift with the wind, and near the ground they spread sideways.",
        },
      ],
      answer: "quartering-tail",
      explanation:
        "A light quartering tailwind can push a larger airplane's vortices forward into the touchdown zone and keep one there. The FAA says this wind requires maximum caution.",
      difficulty: 3,
    },
    {
      id: "as9-p-after-landing",
      format: "scenario",
      conceptIds: ["ground-and-tower"],
      scenario:
        "Priya lands on Runway 4 at Cedar Valley, a fictional towered airport, and turns off onto Taxiway B. She has crossed the hold markings and stopped.",
      prompt: "When should she switch from the tower frequency to ground control?",
      options: [
        { id: "when-told", text: "When the tower tells her to contact ground" },
        {
          id: "touchdown",
          text: "Right at touchdown, to save time",
          feedback: "She stays with the tower while on and leaving the runway, and changes only when told.",
        },
        {
          id: "never",
          text: "Never; she taxis to parking on her own",
          feedback: "Taxiing on the movement area at a towered airport needs instructions from ground control.",
        },
        {
          id: "ctaf",
          text: "She should switch to the CTAF instead",
          feedback: "The CTAF is for airports without an operating tower. Cedar Valley's tower is open.",
        },
      ],
      answer: "when-told",
      explanation:
        "A pilot who has just landed should not change from the tower frequency to ground until the controller says so. Ground then gives taxi instructions to parking.",
      difficulty: 2,
    },
  ],
};

export default lesson;
