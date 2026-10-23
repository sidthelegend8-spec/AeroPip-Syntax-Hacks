import { ACS_PRIVATE, CHART_GUIDE, PHAK } from "../../references";

const lesson = {
  id: "reading-aeronautical-charts",
  subjectId: "navigation",
  order: 3,
  title: "Reading Aeronautical Charts",
  summary: "Learn to read a sectional chart: airports, radio aids, obstacles, terrain and the dates that keep it current.",
  objective:
    "Describe what a VFR sectional chart shows, read an airport data block, recognize VOR and obstacle symbols, interpret a Maximum Elevation Figure, and explain why pilots use only current charts.",
  estimatedMinutes: 8,
  concepts: [
    {
      id: "sectional-charts",
      label: "Sectional charts",
      description:
        "VFR sectional charts show airports, navigation aids, airspace and terrain at a scale of 1:500,000, about 6.86 NM per inch.",
    },
    {
      id: "airport-symbols",
      label: "Airport symbols",
      description:
        "Airport symbols and data blocks show whether an airport has a tower, plus its elevation, lighting, runway length and frequencies.",
    },
    {
      id: "navaid-symbols",
      label: "Navigation aid symbols",
      description: "A VOR is drawn as a hexagon with a center dot inside a compass rose, with an information box nearby.",
    },
    {
      id: "terrain-obstacles",
      label: "Terrain, obstacles, and MEF",
      description:
        "Contour lines show terrain, obstacle labels give heights in MSL and AGL, and each quadrangle's MEF shows its highest elevation plus a buffer.",
    },
    {
      id: "chart-currency",
      label: "Using current charts",
      description: "Sectional charts are revised on a 56-day cycle, and pilots plan and fly only with the current edition.",
    },
  ],
  references: [
    { ...PHAK, section: "Chapter 16: Navigation" },
    { ...CHART_GUIDE, section: "VFR chart terms and symbols" },
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task D: Cross-Country Flight Planning" },
  ],
  steps: [
    {
      type: "concept",
      id: "meet-the-sectional",
      title: "Meet the sectional chart",
      body: [
        "The main chart for flying by sight is the **VFR sectional chart**. It shows airports, navigation aids, airspace, terrain and landmarks such as roads, towns, rivers and lakes, with north toward the top.",
        "Sectionals use a scale of **1:500,000**: one inch on the chart stands for 500,000 inches on the ground, about **6.86 NM**. That is detailed enough to spot landmarks while still fitting a large area on each chart.",
      ],
      visual: {
        name: "chart-excerpt",
        props: { showLegend: true },
        alt: "Stylised, fictional sectional chart excerpt with two airports, a VOR, an obstacle and a maximum elevation figure, plus a legend.",
      },
      callouts: [
        {
          kind: "simplified",
          title: "About our chart pictures",
          text: "The chart pictures in this app are stylised, fictional illustrations drawn in the app's own colors, not real chart colors. When this lesson mentions colors, it is describing real charts in words. On the illustration, identify features by their symbols and labels.",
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
        id: "nav3-sectional-scale",
        format: "multiple-choice",
        conceptIds: ["sectional-charts"],
        prompt: "What is the scale of a VFR sectional chart?",
        options: [
          { id: "500k", text: "1:500,000" },
          {
            id: "250k",
            text: "1:250,000",
            feedback: "That larger, more detailed scale is used by terminal area charts around some busy airports.",
          },
          {
            id: "1m",
            text: "1:1,000,000",
            feedback: "That scale would squeeze twice as much ground into each inch, showing less detail than a sectional.",
          },
          {
            id: "50k",
            text: "1:50,000",
            feedback: "That is closer to a hiking map. A chart that detailed would cover only a tiny area.",
          },
        ],
        answer: "500k",
        explanation:
          "Sectionals are drawn at 1:500,000, so one inch on the chart covers about 6.86 NM on the ground.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "spotting-airports",
      title: "Spotting airports",
      body: [
        "On real sectionals, airports with a **control tower** are printed in **blue**, and airports without a tower are printed in **magenta**, a purplish pink. Many airport symbols show the runway layout inside a circle, and small tick marks around the edge mean fuel is available and the airport is attended during normal working hours.",
        "Our illustration does not use real chart colors. To tell airports apart on it, use the symbols, the legend and the labels, such as **CT**, which marks a control tower frequency.",
      ],
      visual: {
        name: "chart-excerpt",
        props: { highlight: "airport-towered", showLegend: true },
        alt: "Fictional chart excerpt with the towered airport symbol highlighted and the legend visible.",
      },
    },
    {
      type: "question",
      question: {
        id: "nav3-identify-nontowered",
        format: "identify",
        conceptIds: ["airport-symbols"],
        prompt: "Select the airport that has no control tower. Use the legend if you need it.",
        visual: {
          name: "chart-excerpt",
          props: { showLegend: true },
          alt: "Fictional chart excerpt with a legend and several selectable chart symbols.",
        },
        answer: "airport-nontowered",
        explanation:
          "The non-towered airport is the one the legend shows as having no tower. On a real sectional it would be printed in magenta, and its data block would have no CT frequency.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "airport-data-block",
      title: "Reading an airport data block",
      body: [
        "Beside each airport is a **data block**: a few short lines of text packed with information. It starts with the airport name and identifier. At a towered airport, **CT** is followed by the control tower frequency, and a star after it means the tower is part-time.",
        "The next line gives the **field elevation** in feet MSL, then **L** if the runway is lit (an asterisk before the L means the lighting has limits), then the **longest runway** in hundreds of feet, then the **UNICOM** frequency. A **C** in a circle marks the CTAF, the frequency pilots use to talk to each other when no tower is operating.",
      ],
      callouts: [
        {
          kind: "example",
          title: "A fictional data block",
          text: "Picture a data block for Alder Field, in this course's fictional training area: ALDER FIELD (ALD) CT 118.3 ★, then 420 L 45 122.95. It means a part-time tower on 118.3, field elevation 420 ft MSL, a lighted runway, a longest runway of about 4,500 ft and UNICOM on 122.95.",
        },
        {
          kind: "simplified",
          text: "Real data blocks can hold more, such as weather broadcast frequencies. The Chart Supplement lists full details for every airport.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav3-match-data-block",
        format: "match",
        conceptIds: ["airport-symbols"],
        prompt:
          "A fictional data block reads CEDAR VALLEY (CDV) CT 119.2, then 760 L 52 122.95. Match each item with its meaning.",
        pairs: [
          { id: "ct", term: "CT 119.2", definition: "The control tower frequency is 119.2" },
          { id: "elevation", term: "760", definition: "The field elevation is 760 ft above mean sea level" },
          { id: "lighting", term: "L", definition: "The runway has lights" },
          { id: "runway", term: "52", definition: "The longest runway is about 5,200 ft" },
          { id: "unicom", term: "122.95", definition: "The UNICOM frequency" },
        ],
        explanation:
          "A data block always follows the same pattern, so once you know it you can read any airport at a glance. Runway length is in hundreds of feet, so 52 means about 5,200 ft.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "navaid-symbols",
      title: "Navigation aid symbols",
      body: [
        "A **VOR** is a ground radio station that airplanes can navigate by. On a sectional it is drawn as a **hexagon with a dot in the center**, surrounded by a **compass rose**. That rose is lined up with magnetic north, not true north.",
        "Nearby, a boxed label gives the station's name, frequency, three-letter identifier and Morse code. Variations such as a VORTAC or VOR-DME add extra shapes around the hexagon, and the chart legend shows each one.",
      ],
      visual: {
        name: "chart-excerpt",
        props: { highlight: "vor" },
        alt: "Fictional chart excerpt with the VOR symbol and its surrounding compass rose highlighted.",
      },
    },
    {
      type: "question",
      question: {
        id: "nav3-vor-symbol",
        format: "multiple-choice",
        conceptIds: ["navaid-symbols"],
        prompt: "Which symbol marks a VOR on a sectional chart?",
        options: [
          { id: "hexagon", text: "A hexagon with a center dot, inside a compass rose" },
          {
            id: "circle",
            text: "A circle with a runway layout inside it",
            feedback: "That is an airport symbol. Airports are circles or runway outlines, not hexagons.",
          },
          {
            id: "tower",
            text: "A narrow tower shape with two height numbers beside it",
            feedback: "That is an obstacle, such as a radio tower, with its heights above sea level and above the ground.",
          },
          {
            id: "big-number",
            text: "A large number followed by a smaller number",
            feedback: "That is a Maximum Elevation Figure, which shows the highest elevation in a chart quadrangle.",
          },
        ],
        answer: "hexagon",
        explanation:
          "A VOR is a hexagon with a dot in the middle, surrounded by a compass rose aligned with magnetic north. Its information box gives the frequency and identifier.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "terrain-obstacles-mef",
      title: "Terrain, obstacles and the MEF",
      body: [
        "Sectionals show the shape of the land with **contour lines**, which join points of equal elevation, and with shaded tints that change as the ground gets higher. Spot elevations mark individual peaks.",
        "**Obstacles** such as towers show two numbers. The first is the height of the obstacle's top in feet above **mean sea level (MSL)**. The number in parentheses is its height above the ground (**AGL**).",
        "Each quadrangle formed by latitude and longitude lines (30 minutes on a side on a sectional) has a **Maximum Elevation Figure (MEF)** in thousands and hundreds of feet MSL. A large 3 beside a small 4 means 3,400 ft. It covers the highest terrain or obstacle in that box, plus a buffer.",
      ],
      visual: {
        name: "chart-excerpt",
        props: { highlight: "obstacle" },
        alt: "Fictional chart excerpt with an obstacle symbol and its two height numbers highlighted.",
      },
      callouts: [
        {
          kind: "example",
          title: "Reading an obstacle",
          text: "An obstacle labeled 2,049 with (449) underneath has its top at 2,049 ft MSL and stands 449 ft above the ground. So the ground at its base is about 2,049 minus 449 = 1,600 ft MSL.",
        },
        {
          kind: "safety",
          title: "A planning aid, not a promise",
          text: "The MEF is not a guaranteed safe altitude or a legal minimum. Plan to stay well clear of terrain and obstacles, and remember that new towers can go up between chart editions.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav3-obstacle-ground",
        format: "numeric",
        conceptIds: ["terrain-obstacles"],
        prompt:
          "An obstacle on a sectional is labeled 2,317, with (517) underneath. What is the elevation of the ground at its base? Enter a whole number of feet.",
        given: [
          { label: "Top of obstacle", value: "2,317 ft MSL" },
          { label: "Height above ground", value: "517 ft AGL" },
        ],
        answer: 1800,
        tolerance: 0,
        unit: "ft MSL",
        explanation:
          "Subtract the height above the ground from the height above sea level: 2,317 minus 517 = 1,800 ft MSL. The ground is already 1,800 ft high there, and the obstacle rises 517 ft above it.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "current-charts",
      title: "Always use a current chart",
      body: [
        "Charts go out of date. Frequencies change, new towers are built and airspace is redrawn. Sectional charts are revised on a **56-day cycle**, and a chart is out of date as soon as the next edition takes effect. Changes between editions are announced in other sources, such as NOTAMs.",
        "Pilots must plan and fly with **current charts**, either paper or an up-to-date electronic chart. An expired chart is fine for practice at home, but never for a real flight.",
      ],
      callouts: [
        {
          kind: "note",
          title: "Check the date",
          text: "Every chart shows its effective date. Make checking it part of your planning routine, whether the chart is on paper or on a screen.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav3-expired-chart-scenario",
        format: "scenario",
        conceptIds: ["chart-currency"],
        scenario:
          "Priya is planning a cross-country flight and finds a paper sectional in the flight school lounge. The date shows it was replaced by a newer edition two months ago. She figures the airports have not moved, so the old chart should be fine.",
        prompt: "What should Priya do?",
        options: [
          { id: "get-current", text: "Get the current edition, on paper or electronic, and plan with that" },
          {
            id: "use-old",
            text: "Use the old chart, because airports rarely move",
            feedback: "Airports may stay put, but frequencies, airspace and obstacles change. An expired chart can be wrong in ways she cannot see.",
          },
          {
            id: "fly-higher",
            text: "Use the old chart but fly a little higher to be safe",
            feedback: "Extra altitude does not fix out-of-date frequencies or airspace, and it may not clear a new tower either.",
          },
          {
            id: "use-app",
            text: "Use this app's chart illustration instead",
            feedback: "The app's chart is a fictional teaching drawing. It must never be used for navigation.",
          },
        ],
        answer: "get-current",
        explanation:
          "Real flights need current charts. The old one is still useful for practicing chart reading at home.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "nav3-p-identify-vor",
      format: "identify",
      conceptIds: ["navaid-symbols"],
      prompt: "Select the VOR.",
      visual: {
        name: "chart-excerpt",
        props: {},
        alt: "Fictional chart excerpt with several selectable chart symbols.",
      },
      answer: "vor",
      explanation: "The VOR is the hexagon with a dot in its center, surrounded by a compass rose.",
      difficulty: 1,
    },
    {
      id: "nav3-p-airport-colors",
      format: "multiple-choice",
      conceptIds: ["airport-symbols"],
      prompt: "On a real sectional chart, how is an airport without a control tower printed?",
      options: [
        { id: "magenta", text: "In magenta" },
        {
          id: "blue",
          text: "In blue",
          feedback: "Blue is used for airports that have a control tower.",
        },
        {
          id: "black",
          text: "In black with a star",
          feedback: "A star after a tower frequency means the tower is part-time. It does not mark non-towered airports.",
        },
      ],
      answer: "magenta",
      explanation:
        "Real sectionals print towered airports in blue and non-towered airports in magenta. Our illustrations use different colors, so they rely on symbols and labels instead.",
      difficulty: 1,
    },
    {
      id: "nav3-p-chart-currency-tf",
      format: "true-false",
      conceptIds: ["chart-currency"],
      prompt: "A sectional chart stays good to use for a flight as long as it is in good physical condition.",
      answer: false,
      explanation:
        "False. A sectional is out of date once the next edition takes effect, and editions come out every 56 days. Its condition does not matter; its date does.",
      difficulty: 1,
    },
    {
      id: "nav3-p-identify-mef",
      format: "identify",
      conceptIds: ["terrain-obstacles"],
      prompt: "Select the Maximum Elevation Figure (MEF).",
      visual: {
        name: "chart-excerpt",
        props: {},
        alt: "Fictional chart excerpt with several selectable chart symbols.",
      },
      answer: "mef",
      explanation:
        "The MEF is the large number paired with a smaller one in the middle of a quadrangle. It shows the highest elevation in that box, plus a buffer, in feet MSL.",
      difficulty: 2,
    },
    {
      id: "nav3-p-chart-inches",
      format: "numeric",
      conceptIds: ["sectional-charts"],
      prompt: "A route measures 4 inches on a sectional chart. About how long is it? Round to the nearest whole NM.",
      given: [
        { label: "Chart scale", value: "1:500,000" },
        { label: "1 inch on a sectional", value: "about 6.86 NM" },
        { label: "Route length on chart", value: "4 inches" },
      ],
      answer: 27,
      tolerance: 1,
      unit: "NM",
      explanation: "Multiply inches by 6.86: 4 × 6.86 = 27.44, which rounds to about 27 NM.",
      difficulty: 2,
    },
    {
      id: "nav3-p-mef-reading",
      format: "multiple-choice",
      conceptIds: ["terrain-obstacles"],
      prompt: "A quadrangle's MEF shows a large 4 followed by a small 2. What does it tell you?",
      options: [
        { id: "msl", text: "The highest terrain or obstacle in the box, plus a buffer, is about 4,200 ft MSL" },
        {
          id: "agl",
          text: "The highest point in the box is 4,200 ft above the ground",
          feedback: "MEF values are measured from mean sea level, not from the ground.",
        },
        {
          id: "legal-min",
          text: "The lowest legal altitude in the box is 4,200 ft",
          feedback: "The MEF is a planning aid. It is not a legal minimum altitude.",
        },
        {
          id: "forty-two",
          text: "The tallest obstacle in the box is 42 ft high",
          feedback: "The digits are thousands and hundreds of feet, so this MEF means 4,200 ft.",
        },
      ],
      answer: "msl",
      explanation:
        "The large digit is thousands and the small digit is hundreds of feet MSL, so a large 4 and a small 2 mean 4,200 ft MSL. Plan to stay well above it.",
      difficulty: 2,
    },
  ],
};

export default lesson;
