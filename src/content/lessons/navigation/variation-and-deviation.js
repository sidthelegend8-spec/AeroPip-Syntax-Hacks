import { PHAK } from "../../references";

const lesson = {
  id: "variation-and-deviation",
  subjectId: "navigation",
  order: 5,
  title: "Magnetic Variation and Compass Deviation",
  summary: "Turn a true course from the chart into the heading you actually steer on the compass.",
  objective:
    "Explain magnetic variation and compass deviation, read isogonic lines, and convert a true heading into a magnetic heading and a compass heading.",
  estimatedMinutes: 8,
  concepts: [
    {
      id: "magnetic-variation",
      label: "Magnetic variation",
      description: "Variation is the angle between true north and magnetic north at a particular location.",
    },
    {
      id: "isogonic-lines",
      label: "Isogonic lines",
      description: "Isogonic lines on charts connect places with equal variation, and the agonic line marks zero variation.",
    },
    {
      id: "variation-correction",
      label: "Applying variation",
      description: "To convert a true direction to magnetic, subtract east variation and add west variation.",
    },
    {
      id: "compass-deviation",
      label: "Compass deviation",
      description:
        "Deviation is compass error caused by the airplane's own magnetic fields, listed on the compass deviation card.",
    },
    {
      id: "heading-sequence",
      label: "True to compass heading sequence",
      description:
        "Applying wind correction, variation and deviation in order turns a true course into a true, magnetic and then compass heading.",
    },
  ],
  references: [
    { ...PHAK, section: "Chapter 16: Navigation" },
    { ...PHAK, section: "Chapter 8: Flight Instruments" },
  ],
  steps: [
    {
      type: "concept",
      id: "what-is-variation",
      title: "Variation: the gap between two norths",
      body: [
        "In Lesson 1 you met two norths: **true north**, used on the chart, and **magnetic north**, shown by the compass. The angle between them at your location is called **magnetic variation**.",
        "Variation depends on where you are. In some places magnetic north lies east of true north (**east variation**); in others it lies west (**west variation**). Variation also changes slowly over the years as Earth's magnetic field shifts, so charts are updated to match.",
      ],
      visual: {
        name: "compass-rose",
        props: {},
        alt: "Compass rose with north at the top and directions labeled clockwise around the circle.",
      },
    },
    {
      type: "question",
      question: {
        id: "nav5-variation-definition",
        format: "multiple-choice",
        conceptIds: ["magnetic-variation"],
        prompt: "What is magnetic variation?",
        options: [
          { id: "angle", text: "The angle between true north and magnetic north at a location" },
          {
            id: "deviation",
            text: "Compass error caused by the airplane's engine and radios",
            feedback: "That is deviation. Variation comes from Earth itself, not from the airplane.",
          },
          {
            id: "drift",
            text: "The angle between heading and track caused by wind",
            feedback: "That is drift angle, which you met in the last lesson.",
          },
          {
            id: "pole-distance",
            text: "The distance in miles between the two poles",
            feedback: "Variation is an angle measured in degrees, not a distance.",
          },
        ],
        answer: "angle",
        explanation:
          "Variation is the angle, in degrees east or west, between the direction to true north and the direction a compass points at a given place.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "isogonic-lines",
      title: "Isogonic lines",
      body: [
        "Sectional charts show variation with **isogonic lines**: dashed lines (magenta on real charts) labeled with a value such as **8°E** or **5°W**. Everywhere along one line, the variation is the same.",
        "The line where variation is zero is the **agonic line**. Along it, true north and magnetic north lie in the same direction. In the contiguous United States, places west of the agonic line have east variation, and places east of it have west variation.",
      ],
      callouts: [
        {
          kind: "simplified",
          text: "Our fictional training area uses one constant variation, 8°E, everywhere. On real charts variation changes gradually across a region, so use the value from the isogonic lines along your route.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav5-agonic-tf",
        format: "true-false",
        conceptIds: ["isogonic-lines"],
        prompt: "Along the agonic line, magnetic variation is 0°.",
        answer: true,
        explanation:
          "True. The agonic line is the isogonic line with zero variation, so true and magnetic directions are the same there.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "applying-variation",
      title: "Applying variation",
      body: [
        "To turn a true direction into a magnetic one, **subtract east variation** and **add west variation**. Pilots remember it as **'East is least, West is best'**: east makes the number smaller and west makes it bigger.",
        "The rule works for courses and headings alike. In this course's fictional training area the variation is 8°E, so every magnetic direction is the true direction minus 8°.",
      ],
      visual: {
        name: "route-map",
        props: { from: "ALD", to: "BCH" },
        alt: "Fictional training area map with a route drawn from Alder Field northeast to Birch Point.",
      },
      callouts: [
        {
          kind: "example",
          title: "Alder Field to Birch Point",
          text: "In the fictional training area, the true course from Alder Field to Birch Point is about 039°. With 8°E variation, the magnetic course is 039° minus 8° = 031°.",
        },
        {
          kind: "note",
          title: "Going the other way",
          text: "To convert a magnetic direction back to true, reverse the rule: add east variation and subtract west variation.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav5-tc-to-mc",
        format: "numeric",
        conceptIds: ["variation-correction"],
        prompt:
          "In the fictional training area, the true course from Alder Field to Cedar Valley is 085°. What is the magnetic course? Enter the number of degrees only.",
        given: [
          { label: "True course", value: "085°" },
          { label: "Variation", value: "8°E" },
        ],
        answer: 77,
        tolerance: 0,
        unit: "°",
        explanation: "East is least, so subtract east variation: 085° minus 8° = 077° magnetic.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "compass-deviation",
      title: "Deviation: the airplane's own magnetism",
      body: [
        "Even after you correct for variation, the compass has another error. The airplane's engine, steel parts, radios and other electrical equipment create small magnetic fields that pull the compass needle aside. This error is called **deviation**.",
        "Deviation is different on each heading and in each airplane. It is measured and recorded on a **compass deviation card** (also called a compass correction card) mounted on or near the compass. The card lists 'For' magnetic headings and the matching 'Steer' compass headings.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Reading a deviation card",
          text: "If the card says 'For 180, Steer 183', then to fly a magnetic heading of 180° you steer 183° on the compass.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav5-match-terms",
        format: "match",
        conceptIds: ["magnetic-variation", "compass-deviation", "isogonic-lines"],
        prompt: "Match each term with its description.",
        pairs: [
          { id: "variation", term: "Variation", definition: "The angle between true north and magnetic north at your location" },
          { id: "deviation", term: "Deviation", definition: "Compass error caused by the airplane's own magnetic fields" },
          { id: "isogonic", term: "Isogonic line", definition: "A chart line joining places with equal variation" },
          { id: "agonic", term: "Agonic line", definition: "The line where variation is zero" },
        ],
        explanation:
          "Variation comes from Earth and changes with location. Deviation comes from the airplane and changes with heading.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "heading-sequence",
      title: "From true course to compass heading",
      body: [
        "Pilots convert directions in a fixed order. Start with the **true course** (TC) from the chart. Apply the **wind correction angle** (WCA) to get the **true heading** (TH). Apply **variation** to get the **magnetic heading** (MH). Apply **deviation** to get the **compass heading** (CH), the number you actually steer.",
        "Written out: TC ± WCA = TH, then TH ± variation = MH, then MH ± deviation = CH. One way to remember T, V, M, D, C is **Tall Volcanoes Make Dusty Clouds**: True, Variation, Magnetic, Deviation, Compass.",
      ],
      callouts: [
        {
          kind: "simplified",
          text: "You will learn how to find the wind correction angle in the next lesson. For now, treat it as a given number, or as zero in calm wind.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav5-sequence-order",
        format: "order",
        conceptIds: ["heading-sequence"],
        prompt: "Put these directions in the order a pilot works them out, from the chart to the compass.",
        items: [
          { id: "tc", text: "True course, measured on the chart" },
          { id: "th", text: "True heading, after applying the wind correction angle" },
          { id: "mh", text: "Magnetic heading, after applying variation" },
          { id: "ch", text: "Compass heading, after applying deviation" },
        ],
        explanation:
          "True course, true heading, magnetic heading, compass heading. Wind correction comes first, then variation, then deviation.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "nav5-compass-heading",
        format: "numeric",
        conceptIds: ["heading-sequence", "variation-correction", "compass-deviation"],
        prompt:
          "Work through the sequence to find the compass heading to steer. Enter the number of degrees only.",
        given: [
          { label: "True heading", value: "098° (wind correction already applied)" },
          { label: "Variation", value: "8°E" },
          { label: "Deviation card", value: "For 090, Steer 087" },
        ],
        answer: 87,
        tolerance: 0,
        unit: "°",
        explanation:
          "First apply variation: 098° minus 8° east = 090° magnetic. The card says that to fly 090° magnetic you steer 087°, so the compass heading is 087°.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "nav5-p-isogonic-appearance",
      format: "multiple-choice",
      conceptIds: ["isogonic-lines"],
      prompt: "How are isogonic lines shown on a sectional chart?",
      options: [
        { id: "dashed", text: "As dashed lines labeled with a variation such as 8°E" },
        {
          id: "contours",
          text: "As contour lines labeled in feet",
          feedback: "Contour lines show terrain elevation. Isogonic lines show variation in degrees.",
        },
        {
          id: "hexagons",
          text: "As hexagons with compass roses",
          feedback: "A hexagon with a compass rose marks a VOR station.",
        },
        {
          id: "solid-blue",
          text: "As solid lines joining towered airports",
          feedback: "Isogonic lines have nothing to do with airports. They join places with equal variation.",
        },
      ],
      answer: "dashed",
      explanation:
        "Isogonic lines are dashed lines, magenta on real charts, each labeled with its variation in degrees east or west.",
      difficulty: 1,
    },
    {
      id: "nav5-p-deviation-card",
      format: "multiple-choice",
      conceptIds: ["compass-deviation"],
      prompt: "Where would you find the deviation values for a particular airplane's compass?",
      options: [
        { id: "card", text: "On the compass deviation card mounted on or near the compass" },
        {
          id: "sectional",
          text: "On the sectional chart's isogonic lines",
          feedback: "Isogonic lines show variation, which belongs to the location, not to the airplane.",
        },
        {
          id: "same-all",
          text: "Nowhere; deviation is the same for every airplane",
          feedback: "Each airplane has its own magnetic fields, so deviation is measured for each one.",
        },
      ],
      answer: "card",
      explanation: "Deviation is measured for each airplane and written on a card near its compass, listing 'For' and 'Steer' headings.",
      difficulty: 1,
    },
    {
      id: "nav5-p-variation-cause",
      format: "multiple-choice",
      conceptIds: ["magnetic-variation"],
      prompt: "Why might variation be 8°E in one place but 5°W in another?",
      options: [
        {
          id: "location",
          text: "The angle between the directions to true north and to magnetic north depends on where you are",
        },
        {
          id: "compass",
          text: "Each airplane's compass is slightly different",
          feedback: "That describes deviation, which is caused by the airplane itself.",
        },
        {
          id: "wind",
          text: "The wind is blowing from a different direction",
          feedback: "Wind affects your track, not the angle between true and magnetic north.",
        },
        {
          id: "scale",
          text: "The charts are drawn at different scales",
          feedback: "Chart scale changes how big things look, not the direction of north.",
        },
      ],
      answer: "location",
      explanation:
        "From different places on Earth, the geographic pole and the magnetic pole lie in different relative directions. That is why charts mark the local variation with isogonic lines.",
      difficulty: 2,
    },
    {
      id: "nav5-p-west-variation",
      format: "numeric",
      conceptIds: ["variation-correction"],
      prompt: "A pilot's true heading is 220°, and the local variation is 12°W. What is the magnetic heading? Enter the number of degrees only.",
      given: [
        { label: "True heading", value: "220°" },
        { label: "Variation", value: "12°W" },
      ],
      answer: 232,
      tolerance: 0,
      unit: "°",
      explanation: "West is best, so add west variation: 220° plus 12° = 232° magnetic.",
      difficulty: 2,
    },
    {
      id: "nav5-p-deviation-tf",
      format: "true-false",
      conceptIds: ["compass-deviation"],
      prompt: "Deviation is the same on every heading, so one correction works for the whole flight.",
      answer: false,
      explanation:
        "False. Deviation changes with heading, which is why the deviation card lists a separate 'Steer' value for each heading.",
      difficulty: 2,
    },
    {
      id: "nav5-p-added-east-scenario",
      format: "scenario",
      conceptIds: ["variation-correction", "heading-sequence"],
      scenario:
        "Kai is planning a flight in the fictional training area, where variation is 8°E. For a true course of 085°, he writes a magnetic course of 093° on his plan.",
      prompt: "What should Kai do?",
      options: [
        { id: "subtract", text: "Fix it: east variation is subtracted, so the magnetic course is 077°" },
        {
          id: "keep",
          text: "Keep 093°, because variation is always added",
          feedback: "Only west variation is added. East is least, so east variation is subtracted.",
        },
        {
          id: "same",
          text: "Use 085°, because magnetic and true courses are the same in the training area",
          feedback: "They are only the same where variation is 0°. The training area has 8°E.",
        },
        {
          id: "deviation-first",
          text: "Apply deviation first, then variation",
          feedback: "The order is variation first to get magnetic, then deviation to get compass.",
        },
      ],
      answer: "subtract",
      explanation:
        "Adding east variation is a common slip. East is least: 085° minus 8° = 077°, and a quick double-check of each step keeps errors off your plan.",
      difficulty: 3,
    },
  ],
};

export default lesson;
