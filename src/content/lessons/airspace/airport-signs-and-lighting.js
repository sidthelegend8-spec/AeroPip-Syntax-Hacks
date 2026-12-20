import { AIM, PHAK } from "../../references";

const lesson = {
  id: "airport-signs-and-lighting",
  subjectId: "airspace",
  order: 7,
  title: "Airport Signs and Lighting",
  summary: "Read airport signs by their colors and use beacons, glidepath lights and runway lights to find and land on the right runway.",
  objective:
    "Tell the six kinds of airport signs apart by color, explain what a runway holding position sign requires, identify airport beacons, read a VASI and a PAPI, name the colors of runway and taxiway lights, and turn on pilot-controlled lighting.",
  estimatedMinutes: 9,
  concepts: [
    {
      id: "mandatory-signs",
      label: "Mandatory instruction signs",
      description:
        "Red signs with white writing mark runway entrances, critical areas and places aircraft must not enter, such as runway holding positions and no entry areas.",
    },
    {
      id: "guidance-signs",
      label: "Location, direction and destination signs",
      description:
        "Black location signs with yellow writing show where you are, yellow signs with black writing show the way, and black runway distance remaining signs count the runway left in thousands of feet.",
    },
    {
      id: "airport-beacons",
      label: "Airport beacons",
      description:
        "Rotating beacons flash color combinations that show the type of airport, such as white and green for a lighted civil land airport.",
    },
    {
      id: "approach-slope-lights",
      label: "VASI and PAPI",
      description:
        "Visual glideslope lights show red and white to tell a pilot on final whether the airplane is high, low or on the glidepath.",
    },
    {
      id: "runway-taxiway-lights",
      label: "Runway and taxiway lights",
      description:
        "White runway edge lights, green and red runway end lights, flashing REIL, blue taxiway edge lights and green taxiway centerline lights, some of which pilots can turn on by radio.",
    },
  ],
  references: [
    { ...PHAK, section: "Chapter 14: Airport Operations (Airport Signs; Airport Lighting)" },
    {
      ...AIM,
      section: "Chapter 2, Section 3: Airport Marking Aids and Signs (2-3-5 and 2-3-7 to 2-3-13)",
      url: "https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap2_section_3.html",
    },
    {
      ...AIM,
      section: "Chapter 2, Section 1: Airport Lighting Aids (2-1-2 to 2-1-4 and 2-1-8 to 2-1-10)",
      url: "https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap2_section_1.html",
    },
  ],
  steps: [
    {
      type: "concept",
      id: "red-signs",
      title: "Red signs: stop and check",
      body: [
        "Airports use six kinds of signs, and the colors tell you which kind you are looking at. The most important are **mandatory instruction signs**, with a **red background and a white inscription**. They mark the entrance to a runway or a critical area, and places where aircraft must not go.",
        "A **runway holding position sign** stands beside the yellow hold markings where a taxiway meets a runway. Its numbers are arranged like the runway ends: on a sign reading **4-22**, the Runway 4 end is to your left and the Runway 22 end is to your right. Other red signs include **runway approach area** and **ILS critical area** holding position signs, and the **no entry** sign, which keeps aircraft out of an area such as a one-way taxiway.",
        "At an airport with an operating control tower, you must not cross a runway holding position marking without a **clearance from ATC**. At an airport without one, stop and make sure no aircraft, vehicles or people are on the runway or about to use it before you cross.",
      ],
      visual: {
        name: "airport-signs",
        props: { highlight: "holding-position", showLabels: true },
        alt: "Six airport signs with captions. The red runway holding position sign reading 4-22 is highlighted.",
      },
      callouts: [
        {
          kind: "example",
          title: "Holding short at Cedar Valley",
          text: "Cedar Valley is a fictional towered airport in this course. Taxiing out, you reach a red sign reading 4-22 beside four yellow lines across the taxiway. The Runway 4 end is to your left and the Runway 22 end is to your right. You stop before the lines and wait for the tower to clear you.",
        },
        {
          kind: "safety",
          title: "Red means stop and think",
          text: "Red signs mark places where a mistake can put you on a runway in front of a landing airplane. If you are ever unsure whether you may cross, stop short of the hold markings and ask.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as7-identify-holding-position",
        format: "identify",
        conceptIds: ["mandatory-signs"],
        prompt: "Select the sign that marks the spot where you must hold short of a runway.",
        visual: {
          name: "airport-signs",
          props: { showLabels: false },
          alt: "Six airport signs in their real colors, without captions.",
        },
        answer: "holding-position",
        explanation:
          "The runway holding position sign has white runway numbers, here 4-22, on a red background. It stands beside the hold markings at the entrance to the runway.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "guidance-signs",
      title: "Signs that show the way",
      body: [
        "**Location signs** tell you where you are. They have a **black background with a yellow inscription and a yellow border**, and no arrows. A taxiway location sign reading **B** means you are on Taxiway B. Runway location signs work the same way.",
        "**Direction signs** have a **yellow background with a black inscription** and an arrow for each taxiway leading out of the intersection ahead, such as **← C**. **Destination signs** use the same colors, with an arrow pointing the way to a place, such as **RAMP →**. **Information signs** are also yellow with black writing; they give notes such as radio frequencies or noise abatement procedures.",
        "**Runway distance remaining signs** stand beside the runway with a **black background and a white number**. The number is the landing runway left in **thousands of feet**, so a **3** means about 3,000 ft to go.",
      ],
      visual: {
        name: "airport-signs",
        props: { highlight: "location", showLabels: true },
        alt: "Six airport signs with captions. The taxiway location sign, a yellow B on black with a yellow border, is highlighted.",
      },
      callouts: [
        {
          kind: "example",
          title: "Reading an intersection",
          text: "Ahead you see a black sign with a yellow B next to a yellow sign reading ← C. You are on Taxiway B, and Taxiway C leads off to the left at the intersection.",
        },
        {
          kind: "simplified",
          title: "A rule of thumb",
          text: "Black with yellow tells you where you are; yellow with black tells you where to go. A few signs break the pattern, such as the yellow runway boundary sign that shows you when you are clear of a runway.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as7-match-signs",
        format: "match",
        conceptIds: ["guidance-signs", "mandatory-signs"],
        prompt: "Match each sign with what it tells you.",
        pairs: [
          { id: "holding", term: "White 4-22 on red", definition: "This is a runway entrance; stop here unless you are cleared (or, with no tower, the runway is clear)" },
          { id: "location", term: "Yellow B on black, yellow border", definition: "You are on Taxiway B" },
          { id: "direction", term: "Black ← C on yellow", definition: "Taxiway C leads off to the left at the intersection ahead" },
          { id: "destination", term: "Black RAMP → on yellow", definition: "The way to the ramp is to the right" },
          { id: "distance", term: "White 3 on black beside a runway", definition: "About 3,000 ft of runway remain" },
        ],
        explanation:
          "Red signs are mandatory instructions. Black with yellow shows your location. Yellow with black shows directions and destinations. A white number on black counts the runway left in thousands of feet.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "airport-beacons",
      title: "Airport beacons",
      body: [
        "At night, a rotating **airport beacon** helps you find an airport from miles away. Its colors tell you the type of airport: **white and green** for a lighted civil land airport, **white and yellow** for a water airport, and **white, yellow and green** for a heliport.",
        "A **military airport** beacon also flashes white and green, but it shows **two quick white flashes** between the green flashes.",
        "Beacons usually run from dusk to dawn. In a Class B, C, D or E surface area, a beacon turned on in daylight **often** means the weather is below basic VFR minimums: ground visibility under **3 statute miles** or a ceiling under **1,000 ft**. But many beacons are switched by timers or light sensors, and no rule requires the daytime signal.",
      ],
      callouts: [
        {
          kind: "safety",
          title: "Check the weather yourself",
          text: "Never rely on the beacon to tell you whether conditions are VFR. Getting the weather is part of your preflight planning, and it is your job as the pilot.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as7-beacon-colors",
        format: "multiple-choice",
        conceptIds: ["airport-beacons"],
        prompt: "At night you spot a beacon flashing white and yellow. What kind of airport is it?",
        options: [
          { id: "water", text: "A lighted water airport" },
          {
            id: "land",
            text: "A lighted civil land airport",
            feedback: "A civil land airport beacon flashes white and green.",
          },
          {
            id: "military",
            text: "A military airport",
            feedback: "A military beacon flashes green with two quick white flashes between the green ones.",
          },
          {
            id: "heliport",
            text: "A heliport",
            feedback: "A heliport beacon flashes three colors: white, yellow and green.",
          },
        ],
        answer: "water",
        explanation:
          "White and yellow marks a lighted water airport, such as a seaplane base. White and green marks a civil land airport.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "glidepath-lights",
      title: "Lights that show the glidepath",
      body: [
        "On final approach, **visual glideslope indicators** show whether you are on the right descent path, normally about **3 degrees**. Each light shines **white** in the upper part of its beam and **red** in the lower part, so the color you see depends on your height.",
        "A two-bar **VASI** (visual approach slope indicator) has a near bar and a far bar. On the glidepath you see the far bar **red** above the near bar **white**: **red over white**. Too high, both bars look **white**. Too low, both look **red**.",
        "A **PAPI** (precision approach path indicator) has **four lights in a row**, normally on the left side of the runway. On the glidepath you see **two white and two red**. More white means you are high, up to four white when well high. More red means you are low, up to four red when well low.",
        "These lights clear obstacles only near the extended runway centerline, so start descending on them only once you are lined up with the runway.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Fixing a high approach",
          text: "On a night final into Alder Field, a fictional airport, the PAPI shows three white lights and one red. You are slightly high, so you reduce power a little and steepen your descent until you see two white and two red.",
        },
        {
          kind: "simplified",
          text: "Pilots remember the VASI with a rhyme: red over white, you're all right. Some airports use other systems, such as tri-color or pulsating lights, but the VASI and PAPI are the ones you will meet most often.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as7-vasi-white-white",
        format: "multiple-choice",
        conceptIds: ["approach-slope-lights"],
        prompt: "On final approach, both bars of a two-bar VASI look white. What does that tell you?",
        options: [
          { id: "high", text: "You are above the glidepath" },
          {
            id: "on-path",
            text: "You are on the glidepath",
            feedback: "On the glidepath you see red over white: the far bar red and the near bar white.",
          },
          {
            id: "low",
            text: "You are below the glidepath",
            feedback: "Below the glidepath, both bars look red.",
          },
          {
            id: "closed",
            text: "The runway is closed",
            feedback: "VASI colors show your height compared with the glidepath. They do not show whether a runway is open.",
          },
        ],
        answer: "high",
        explanation:
          "Each VASI light is white in the upper part of its beam. Seeing white from both bars means you are above both beams' red sections, so you are high.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "as7-papi-scenario",
        format: "scenario",
        conceptIds: ["approach-slope-lights"],
        scenario:
          "Jordan is on a night final approach to Runway 4 at Cedar Valley, a fictional airport. The PAPI beside the runway shows one white light and three red lights.",
        prompt: "What is happening, and what should Jordan do?",
        options: [
          {
            id: "slightly-low",
            text: "He is slightly low; add a little power and shallow the descent until he sees two white and two red",
          },
          {
            id: "slightly-high",
            text: "He is slightly high; reduce power and descend faster",
            feedback: "More red means low, not high. Descending faster would take him further below the glidepath.",
          },
          {
            id: "on-path",
            text: "He is on the glidepath; no change is needed",
            feedback: "On the glidepath a PAPI shows two white and two red. Three red means he is below it.",
          },
          {
            id: "ignore",
            text: "Nothing; a PAPI is meant for daytime use only",
            feedback: "A PAPI works day and night, and it is visible up to about 20 miles at night.",
          },
        ],
        answer: "slightly-low",
        explanation:
          "One white and three red means slightly below the glidepath. Jordan should shallow his descent until the PAPI shows two white and two red, then hold that picture.",
        difficulty: 3,
      },
    },
    {
      type: "concept",
      id: "runway-taxiway-lights",
      title: "Runway and taxiway lights",
      body: [
        "**Runway edge lights** outline the runway in **white**. On an instrument runway, the last **2,000 ft** or half the runway, whichever is less, shows **yellow** instead, a caution zone for landing. Lights at each runway end show **green** toward an airplane on approach, marking the **threshold**, and **red** toward an airplane on the runway, marking the end.",
        "**Runway end identifier lights (REIL)** are a pair of **synchronized flashing lights**, one on each side of the threshold, that help you pick out the runway end. On the ground, **taxiway edge lights** are **blue** and **taxiway centerline lights** are **green**.",
        "At many airports without an operating tower, you turn the lights on yourself with **pilot-controlled lighting**. Tune the published frequency and key the microphone **7 times within 5 seconds** for the highest intensity, **5 times** for medium or lower, or **3 times** for the lowest. The lights stay on for **15 minutes** after the last activation.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Lighting up Birch Point",
          text: "Imagine the fictional Birch Point (BCH) has pilot-controlled lights on 122.8. Arriving at night, you key the mic 7 times within 5 seconds to bring everything to full brightness, then 5 or 3 times if you want the lights dimmer.",
        },
        {
          kind: "note",
          title: "Finding the frequency",
          text: "The Chart Supplement lists each airport's lighting and the frequency that turns it on. It is often the CTAF, but not always, and sectional charts do not show it. Key the mic again as you near the airport so you get the full 15 minutes.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as7-pcl-clicks",
        format: "numeric",
        conceptIds: ["runway-taxiway-lights"],
        prompt:
          "You want a standard pilot-controlled lighting system at its highest intensity. How many times do you key the microphone within 5 seconds?",
        answer: 7,
        tolerance: 0,
        unit: "times",
        explanation:
          "Seven clicks within 5 seconds gives the highest intensity available. Five clicks gives medium or lower, and three gives the lowest. Starting with seven makes sure every controlled light comes on.",
        difficulty: 2,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "as7-p-identify-distance-remaining",
      format: "identify",
      conceptIds: ["guidance-signs"],
      prompt: "Select the sign that tells you how much runway is left.",
      visual: {
        name: "airport-signs",
        props: { showLabels: false },
        alt: "Six airport signs in their real colors, without captions.",
      },
      answer: "distance-remaining",
      explanation:
        "The runway distance remaining sign is a white number on a black background beside the runway. Its 3 means about 3,000 ft of runway are left.",
      difficulty: 1,
    },
    {
      id: "as7-p-identify-location",
      format: "identify",
      conceptIds: ["guidance-signs"],
      prompt: "Select the sign that tells you which taxiway you are on.",
      visual: {
        name: "airport-signs",
        props: { showLabels: false },
        alt: "Six airport signs in their real colors, without captions.",
      },
      answer: "location",
      explanation:
        "A taxiway location sign has a yellow letter on a black background with a yellow border, and no arrow. This one says you are on Taxiway B.",
      difficulty: 1,
    },
    {
      id: "as7-p-hold-short-scenario",
      format: "scenario",
      conceptIds: ["mandatory-signs"],
      scenario:
        "At Cedar Valley, a fictional towered airport, ground control tells Sam to taxi to Runway 4 via Taxiway A. Sam reaches a red sign reading 4-22 beside four yellow lines across the taxiway. The runway looks empty.",
      prompt: "What should Sam do?",
      options: [
        { id: "hold", text: "Stop before the hold markings and wait for a clearance from the tower" },
        {
          id: "line-up",
          text: "Taxi onto Runway 4, since ground cleared him to it",
          feedback: "A taxi clearance to a departure runway does not let you enter it. You need a further clearance from the tower.",
        },
        {
          id: "look-cross",
          text: "Look both ways, and if no one is coming, taxi onto the runway",
          feedback: "That is the practice at airports without an operating tower. Here the tower must clear him first.",
        },
        {
          id: "ignore",
          text: "Keep going, because red signs only matter at night",
          feedback: "Red mandatory signs apply day and night. They mark the runway entrance.",
        },
      ],
      answer: "hold",
      explanation:
        "At a towered airport, pilots must not cross a runway holding position marking without an ATC clearance. A taxi clearance to Runway 4 takes Sam to the hold line, not onto the runway.",
      difficulty: 3,
    },
    {
      id: "as7-p-beacon-daylight-tf",
      format: "true-false",
      conceptIds: ["airport-beacons"],
      prompt:
        "If the beacon at an airport in a Class D surface area is on in daylight, you can be sure the weather is below VFR minimums.",
      answer: false,
      explanation:
        "False. A daytime beacon often means visibility under 3 miles or a ceiling under 1,000 ft, but many beacons run on timers or light sensors and no rule requires it. Check the actual weather.",
      difficulty: 2,
    },
    {
      id: "as7-p-light-colors",
      format: "match",
      conceptIds: ["runway-taxiway-lights"],
      prompt: "Match each airport light with how it looks.",
      pairs: [
        { id: "taxi-edge", term: "Taxiway edge lights", definition: "Blue" },
        { id: "taxi-center", term: "Taxiway centerline lights", definition: "Steady green" },
        { id: "runway-edge", term: "Runway edge lights", definition: "White, with yellow near the end of an instrument runway" },
        { id: "runway-end", term: "Runway end lights seen from the runway", definition: "Red" },
        { id: "reil", term: "REIL", definition: "A pair of synchronized flashing lights beside the threshold" },
      ],
      explanation:
        "Blue edges and green centerlines mean taxiway. White edges mean runway. The runway end shows green toward arriving airplanes and red toward airplanes on the runway, and REIL flash to mark the threshold.",
      difficulty: 2,
    },
    {
      id: "as7-p-papi-four-red",
      format: "multiple-choice",
      conceptIds: ["approach-slope-lights"],
      prompt: "On final approach, all four lights of the PAPI look red. What does that mean?",
      options: [
        { id: "low", text: "You are well below the glidepath" },
        {
          id: "high",
          text: "You are well above the glidepath",
          feedback: "Well above the glidepath, all four lights look white.",
        },
        {
          id: "on-path",
          text: "You are on the glidepath",
          feedback: "On the glidepath a PAPI shows two white and two red.",
        },
        {
          id: "stop",
          text: "The tower wants you to stop",
          feedback: "A PAPI is a glidepath guide, not a signal from the tower.",
        },
      ],
      answer: "low",
      explanation:
        "More red means lower. Four red lights means you are well below the glidepath, where you may be too low to clear obstacles, so add power and level off until you see two white and two red.",
      difficulty: 1,
    },
  ],
};

export default lesson;
