import { AC_90_66, AIM, PHAK, cfr14 } from "../../references";

const lesson = {
  id: "traffic-pattern",
  subjectId: "airspace",
  order: 8,
  title: "The Traffic Pattern",
  summary: "Fly the standard rectangle around the runway: its legs, its altitude, how to join and leave it, and how to read the wind.",
  objective:
    "Name the legs of the traffic pattern in order, find the pattern altitude, describe the recommended 45 degree entry and the standard departures, explain when turns are to the left or the right, and read a windsock, wind tee, tetrahedron and segmented circle.",
  estimatedMinutes: 9,
  concepts: [
    {
      id: "pattern-legs",
      label: "The pattern legs",
      description:
        "The traffic pattern is a rectangle around the runway made of the departure (upwind), crosswind, downwind, base and final legs.",
    },
    {
      id: "pattern-entry-exit",
      label: "Entering and leaving the pattern",
      description:
        "Arrivals join at pattern altitude, usually 1,000 ft above the airport for propeller airplanes, on a 45 degree angle to the downwind leg abeam midfield; departures go straight out or turn 45 degrees in the pattern direction after reaching pattern altitude.",
    },
    {
      id: "pattern-direction",
      label: "Left and right traffic",
      description:
        "Pattern turns are to the left unless markings, light signals or published information such as RP on the chart call for right turns.",
    },
    {
      id: "wind-indicators",
      label: "Wind indicators",
      description:
        "Windsocks and wind tees show the wind, a tetrahedron shows the landing direction, and a segmented circle shows runway alignment and pattern direction.",
    },
  ],
  references: [
    { ...PHAK, section: "Chapter 14: Airport Operations (Traffic Patterns; Wind Direction Indicators)" },
    {
      ...AIM,
      section: "Chapter 4, Section 3: Airport Operations (4-3-2 to 4-3-4)",
      url: "https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_3.html",
    },
    { ...AC_90_66, section: "Paragraphs 9 to 11 and Appendix A: Traffic Patterns" },
    cfr14("91.126", "Operating on or in the vicinity of an airport in Class G airspace"),
    cfr14("91.127", "Operating on or in the vicinity of an airport in Class E airspace"),
  ],
  steps: [
    {
      type: "concept",
      id: "pattern-legs",
      title: "A rectangle around the runway",
      body: [
        "Airplanes arriving at and leaving an airport follow a standard path called the **traffic pattern**. It is a rectangle drawn around the runway, so everyone knows where to look for everyone else.",
        "After takeoff you fly the **departure leg**, straight ahead along the runway centerline; its continuation is called the **upwind** leg. Then you turn onto the **crosswind** leg, at right angles to the runway beyond its departure end. Next comes the **downwind** leg, parallel to the runway and flown in the **opposite direction** to landing. The **base** leg crosses at right angles off the approach end, and the **final approach** lines you up with the runway to land.",
        "Hold pattern altitude on downwind until you are at least abeam the approach end of the runway, then start down. Finish your turn onto final at least **1/4 mile** from the runway.",
      ],
      visual: {
        name: "traffic-pattern",
        props: { showLabels: true },
        alt: "Top view of a runway with a left-hand traffic pattern: departure, crosswind, downwind, base and final legs, plus a 45 degree entry to downwind.",
      },
      callouts: [
        {
          kind: "example",
          title: "Which way is downwind?",
          text: "Say you plan to land on Runway 36, which points about 360°. Final approach is flown on about 360°, so the downwind leg runs the opposite way, on about 180°.",
        },
        {
          kind: "simplified",
          text: "Real patterns are not perfect rectangles. Their size changes with the airplane's speed and with local rules, but the order of the legs is always the same.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as8-identify-downwind",
        format: "identify",
        conceptIds: ["pattern-legs"],
        prompt: "Select the downwind leg.",
        visual: {
          name: "traffic-pattern",
          props: { showLabels: false },
          alt: "Top view of a runway with a left-hand traffic pattern drawn around it, without leg names.",
        },
        answer: "downwind",
        explanation:
          "The downwind leg runs parallel to the runway in the opposite direction to landing. It is the long side of the rectangle across from the runway.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "entering-the-pattern",
      title: "Joining the pattern",
      body: [
        "Every airplane in the pattern should fly at the same height, the **traffic pattern altitude**, so pilots know where to look. Unless the Chart Supplement publishes a different one, the recommended pattern altitude for propeller airplanes is **1,000 ft above ground level (AGL)**, measured from the airport's elevation.",
        "The recommended way in is to fly a course at **45 degrees to the downwind leg**, already level at pattern altitude, and join downwind **abeam the middle of the runway** (midfield). That gives you time to see the whole pattern and fit in behind the traffic already there.",
        "The FAA discourages VFR straight-in approaches, especially when others are in the pattern. If you arrive from the other side of the airport, one method is to announce your plan, cross over midfield at least 500 ft above pattern altitude, descend to pattern altitude once you are well clear of the pattern, and then turn back to join on the 45 degree entry.",
      ],
      visual: {
        name: "traffic-pattern",
        props: { highlight: "entry-45", showLabels: true },
        alt: "Traffic pattern diagram with the 45 degree entry to the downwind leg highlighted, joining downwind abeam the middle of the runway.",
      },
      callouts: [
        {
          kind: "example",
          title: "Pattern altitude at Birch Point",
          text: "Birch Point (BCH), a fictional airport in this course, sits at 1,150 ft above sea level. With no other altitude published, its pattern altitude is 1,150 + 1,000 = 2,150 ft MSL, the number you read on your altimeter.",
        },
        {
          kind: "safety",
          title: "Do not descend into the pattern",
          text: "Entering while descending can put you right on top of an airplane already in the pattern, hidden below your nose. Be level at pattern altitude before you join.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as8-pattern-altitude",
        format: "numeric",
        conceptIds: ["pattern-entry-exit"],
        prompt:
          "Cedar Valley, a fictional airport, has a field elevation of 760 ft and no special pattern altitude published. What altitude should your altimeter read on downwind in a propeller airplane? Enter feet MSL.",
        given: [
          { label: "Field elevation", value: "760 ft MSL" },
          { label: "Recommended pattern height", value: "1,000 ft AGL" },
        ],
        answer: 1760,
        tolerance: 0,
        unit: "ft MSL",
        explanation:
          "Pattern altitude is measured from the ground, but the altimeter reads height above sea level. Add the two: 760 + 1,000 = 1,760 ft MSL.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "leaving-the-pattern",
      title: "Leaving the pattern",
      body: [
        "After takeoff or a go-around, keep flying **straight ahead until you are beyond the departure end** of the runway.",
        "If you are staying in the pattern, start the turn to crosswind only once you are past the end of the runway and **within 300 ft of pattern altitude**, then level off at pattern altitude for downwind.",
        "If you are leaving, either continue **straight out**, or make a **45 degree turn in the direction of the pattern** (left in a left-hand pattern, right in a right-hand pattern) once you are beyond the departure end and have reached pattern altitude. Watch for traffic entering the pattern before you turn.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Heading out from Birch Point",
          text: "You take off from Runway 36 at the fictional Birch Point, which uses right traffic for that runway (more on that next), and you want to head northeast. You climb straight ahead past the runway end to 2,150 ft MSL, then turn 45 degrees right and fly on toward your destination.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as8-departure-scenario",
        format: "scenario",
        conceptIds: ["pattern-entry-exit", "pattern-direction"],
        scenario:
          "Maya takes off from Runway 18 at a non-towered airport that uses the standard left-hand pattern. Her destination lies to the southeast, so she wants to leave the pattern. She is climbing through 400 ft above the ground, still over the runway.",
        prompt: "What should Maya do?",
        options: [
          {
            id: "straight-then-45",
            text: "Climb straight ahead past the runway end to pattern altitude, then turn 45 degrees left, or simply continue straight out",
          },
          {
            id: "turn-now",
            text: "Turn left toward her destination right away to save time",
            feedback: "Turning before the end of the runway and below pattern altitude can cut across airplanes in the pattern. Fly straight out past the runway end first.",
          },
          {
            id: "right-45",
            text: "Climb to pattern altitude, then make a 45 degree right turn",
            feedback: "In a left-hand pattern the 45 degree departure turn is to the left. A right turn would cross the flow of traffic.",
          },
          {
            id: "downwind",
            text: "Turn crosswind and fly the downwind leg to leave from there",
            feedback: "That takes her around the pattern instead of out of it. Departing traffic leaves straight out or with a 45 degree turn.",
          },
        ],
        answer: "straight-then-45",
        explanation:
          "Departing airplanes fly straight ahead until beyond the departure end, then either continue straight out or turn 45 degrees in the pattern direction after reaching pattern altitude. On Runway 18, a left turn points her southeast.",
        difficulty: 3,
      },
    },
    {
      type: "concept",
      id: "left-and-right",
      title: "Left and right traffic",
      body: [
        "Standard pattern turns are to the **left**. At an airport without an operating control tower in Class G airspace, the rules say pilots of powered airplanes approaching to land must make **all turns to the left** unless the airport shows **approved light signals or visual markings** for right turns. The same rule applies at airports in Class E airspace. At a towered airport, you circle to the left unless the tower tells you otherwise.",
        "Some runways use **right traffic** because of special local conditions. On sectional charts, the bottom of the airport data block shows **RP** (right pattern) followed by the runways that use it, such as **RP 36**. Runways not listed use left traffic. The Chart Supplement gives the details.",
      ],
      visual: {
        name: "traffic-pattern",
        props: { direction: "right", showLabels: true },
        alt: "The same traffic pattern drawn as a right-hand pattern, with every turn to the right and the downwind leg on the other side of the runway.",
      },
      callouts: [
        {
          kind: "example",
          title: "Reading RP",
          text: "Imagine the fictional Birch Point's data block ends with RP 36. Landing on Runway 36 you fly right traffic: right downwind, right base and every turn to the right. Landing on Runway 18 you fly standard left traffic.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as8-left-turns-tf",
        format: "true-false",
        conceptIds: ["pattern-direction"],
        prompt:
          "At an airport without an operating control tower in Class G airspace, airplane pilots may turn either way in the pattern, whichever is more convenient.",
        answer: false,
        explanation:
          "False. Airplane pilots approaching to land must make all turns to the left unless approved light signals or visual markings call for right turns (14 CFR 91.126).",
        difficulty: 1,
      },
    },
    {
      type: "question",
      question: {
        id: "as8-identify-right-base",
        format: "identify",
        conceptIds: ["pattern-legs", "pattern-direction"],
        prompt: "This runway uses right traffic. Select the base leg.",
        visual: {
          name: "traffic-pattern",
          props: { direction: "right", showLabels: false },
          alt: "Top view of a runway with a right-hand traffic pattern drawn around it, without leg names.",
        },
        answer: "base",
        explanation:
          "The base leg crosses at right angles off the approach end of the runway, between downwind and final. In a right-hand pattern it sits on the other side of the runway, and you turn right onto it.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "wind-indicators",
      title: "Reading the wind",
      body: [
        "You want to take off and land **into the wind**. With no one on the radio to tell you, look for the airport's wind indicators.",
        "A **windsock** (or wind cone) is a fabric tube. Its **large end points into the wind**, so the wind blows in the wide end and out the narrow end, and the sock streams downwind. A **wind tee** is a T shape whose large end, the crossbar, also points into the wind. A **tetrahedron** is a pointed shape whose **small end points in the direction of landing**. Use it only for landing direction, never to judge the wind.",
        "At airports without an operating tower, these often sit in or near a **segmented circle**. Its **landing strip indicators** show which way the runways run, and its L-shaped **traffic pattern indicators** show the direction of turns when the pattern is not the normal left traffic.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Picking a runway",
          text: "At the fictional Birch Point, the windsock's narrow end points south. The wind is blowing toward the south, so it comes from the north. You land on Runway 36, heading north into the wind.",
        },
        {
          kind: "safety",
          text: "Check the wind indicators even if someone on the radio gives you the wind. There is no guarantee the radio information is accurate. In very light winds, a tetrahedron may not line up with the runway the airport prefers.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as8-windsock",
        format: "multiple-choice",
        conceptIds: ["wind-indicators"],
        prompt: "A windsock is streaming out with its narrow end pointing west. Where is the wind coming from?",
        options: [
          { id: "east", text: "From the east" },
          {
            id: "west",
            text: "From the west",
            feedback: "The sock streams downwind. Its narrow end points the way the wind is going, not where it comes from.",
          },
          {
            id: "north",
            text: "From the north",
            feedback: "The sock lines up with the wind, so the wind is blowing along the line of the sock, east to west.",
          },
          {
            id: "calm",
            text: "There is no wind",
            feedback: "A windsock that is streaming out shows wind. In calm air it hangs limp.",
          },
        ],
        answer: "east",
        explanation:
          "The wide end of a windsock points into the wind. If the narrow end points west, the wide end faces east, so the wind is from the east.",
        difficulty: 2,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "as8-p-order-legs",
      format: "order",
      conceptIds: ["pattern-legs"],
      prompt: "You take off and stay in the pattern to land again. Put the legs in the order you fly them.",
      items: [
        { id: "departure", text: "Departure (upwind)" },
        { id: "crosswind", text: "Crosswind" },
        { id: "downwind", text: "Downwind" },
        { id: "base", text: "Base" },
        { id: "final", text: "Final approach" },
      ],
      explanation:
        "Departure, crosswind, downwind, base and final. The legs go around the rectangle in the same order every time, whether the pattern is left or right.",
      difficulty: 2,
    },
    {
      id: "as8-p-entry-method",
      format: "multiple-choice",
      conceptIds: ["pattern-entry-exit"],
      prompt: "What is the recommended way to join the traffic pattern at a non-towered airport?",
      options: [
        { id: "forty-five", text: "On a 45 degree angle to the downwind leg, level at pattern altitude, abeam midfield" },
        {
          id: "straight-in",
          text: "Straight in to final from several miles out",
          feedback: "The FAA discourages VFR straight-in approaches, especially when others are in the pattern, because they raise the risk of a midair collision.",
        },
        {
          id: "descending",
          text: "Descending onto the downwind leg from above",
          feedback: "Descending entries can put you on top of an airplane already in the pattern. Be level at pattern altitude first.",
        },
        {
          id: "base",
          text: "Straight onto the base leg from the side",
          feedback: "Joining on base skips most of the pattern and makes it hard for other pilots to see you coming.",
        },
      ],
      answer: "forty-five",
      explanation:
        "Fly a 45 degree angle to downwind, already level at pattern altitude, and join abeam the middle of the runway. It gives you a clear view of the pattern and the traffic in it.",
      difficulty: 1,
    },
    {
      id: "as8-p-identify-entry",
      format: "identify",
      conceptIds: ["pattern-entry-exit"],
      prompt: "Select the recommended path for joining the pattern.",
      visual: {
        name: "traffic-pattern",
        props: { showLabels: false },
        alt: "Top view of a runway with a left-hand traffic pattern drawn around it, without leg names.",
      },
      answer: "entry-45",
      explanation:
        "The 45 degree entry meets the downwind leg abeam the middle of the runway. You fly it level at pattern altitude.",
      difficulty: 1,
    },
    {
      id: "as8-p-rp-scenario",
      format: "scenario",
      conceptIds: ["pattern-direction"],
      scenario:
        "Lena is flying to Birch Point, a fictional non-towered airport. Its data block ends with RP 36. The windsock shows a north wind, so she will land on Runway 36.",
      prompt: "How should Lena fly the pattern?",
      options: [
        { id: "right", text: "Right traffic: right downwind and right base, with every turn to the right" },
        {
          id: "left",
          text: "Left traffic, because left is always standard",
          feedback: "Left is the default, but RP 36 means Runway 36 uses a right-hand pattern.",
        },
        {
          id: "either",
          text: "Either direction, since the airport has no tower",
          feedback: "Pilots must follow the published direction. A missing tower does not make the pattern optional.",
        },
        {
          id: "straight-in",
          text: "A straight-in approach, to avoid the question",
          feedback: "VFR straight-ins are discouraged, especially when others may be in the pattern. She should fly the published right pattern.",
        },
      ],
      answer: "right",
      explanation:
        "RP followed by a runway number means that runway uses right traffic. Lena flies right downwind and right base for Runway 36, and would fly left traffic if landing on Runway 18.",
      difficulty: 2,
    },
    {
      id: "as8-p-match-indicators",
      format: "match",
      conceptIds: ["wind-indicators"],
      prompt: "Match each airport indicator with what it shows.",
      pairs: [
        { id: "windsock", term: "Windsock", definition: "Wind direction; its large end points into the wind" },
        { id: "tetrahedron", term: "Tetrahedron", definition: "Landing direction; its small end points the way to land" },
        { id: "strip", term: "Landing strip indicators", definition: "Which way the runways are aligned" },
        { id: "pattern", term: "Traffic pattern indicators", definition: "The direction of turns when it is not the normal left traffic" },
        { id: "circle", term: "Segmented circle", definition: "A ring that groups the indicators in one easy-to-see spot" },
      ],
      explanation:
        "The segmented circle collects the airport's visual indicators. Wind indicators show the wind, the tetrahedron shows the landing direction, and the strip and pattern indicators show the runways and the way to turn.",
      difficulty: 2,
    },
    {
      id: "as8-p-tetrahedron-tf",
      format: "true-false",
      conceptIds: ["wind-indicators"],
      prompt: "A tetrahedron is a good way to judge the wind direction, especially when the wind is very light.",
      answer: false,
      explanation:
        "False. A tetrahedron shows the landing direction only. Pilots are cautioned not to use it for wind, and in very light winds it may not even line up with the preferred runway. Use a windsock instead.",
      difficulty: 3,
    },
  ],
};

export default lesson;
