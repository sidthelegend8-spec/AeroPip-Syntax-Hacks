import { PHAK } from "../../references";

const lesson = {
  id: "latitude-and-longitude",
  subjectId: "navigation",
  order: 2,
  title: "Latitude and Longitude",
  summary: "Learn the grid of lines that lets pilots name any spot on Earth and measure distance with it.",
  objective:
    "Explain latitude and longitude, read a position written in degrees and minutes, and use latitude to find the distance between two points on the same meridian.",
  estimatedMinutes: 7,
  concepts: [
    {
      id: "parallels-latitude",
      label: "Latitude",
      description: "Parallels of latitude run east and west and measure distance north or south of the equator, from 0° to 90°.",
    },
    {
      id: "meridians-longitude",
      label: "Longitude",
      description:
        "Meridians of longitude run from pole to pole and measure distance east or west of the prime meridian, from 0° to 180°.",
    },
    {
      id: "coordinate-notation",
      label: "Reading coordinates",
      description: "A position is written as latitude then longitude, in degrees and minutes, such as N 40°30' W 105°15'.",
    },
    {
      id: "latitude-distance",
      label: "Distance from latitude",
      description:
        "One degree of latitude is about 60 NM and one minute is about 1 NM, but degrees of longitude shrink toward the poles.",
    },
  ],
  references: [{ ...PHAK, section: "Chapter 16: Navigation" }],
  steps: [
    {
      type: "concept",
      id: "lines-of-latitude",
      title: "Lines of latitude",
      body: [
        "To describe any place on Earth, navigators use a grid of imaginary lines. The first set are **parallels of latitude**. They circle the globe running east and west, parallel to the **equator**.",
        "Latitude measures how far north or south of the equator a place is. The equator is **0°**, and latitude climbs to **90° N** at the North Pole and **90° S** at the South Pole. Every place on the same parallel has the same latitude.",
      ],
      visual: {
        name: "globe-grid",
        props: { emphasis: "latitude" },
        alt: "Globe with the equator and several parallels of latitude drawn as east-west circles.",
      },
      callouts: [
        {
          kind: "note",
          title: "Memory trick",
          text: "Lines of **lat**itude lie **flat**, like the rungs of a ladder.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav2-identify-equator",
        format: "identify",
        conceptIds: ["parallels-latitude"],
        prompt: "Select the equator.",
        visual: {
          name: "globe-grid",
          props: {},
          alt: "Globe with parallels and meridians that can each be selected.",
        },
        answer: "equator",
        explanation:
          "The equator is the parallel at 0° latitude, halfway between the poles. Every other latitude is measured north or south from it.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "lines-of-longitude",
      title: "Lines of longitude",
      body: [
        "The second set of lines are **meridians of longitude**. Each one runs from the North Pole to the South Pole. Meridians are not parallel: they are farthest apart at the equator and meet at the poles.",
        "Longitude measures how far east or west a place is from the **prime meridian**, the 0° meridian that passes through Greenwich, England. Longitude runs from **0° to 180° E** and from **0° to 180° W**. The 180° meridian is on the far side of the world from Greenwich.",
      ],
      visual: {
        name: "globe-grid",
        props: { emphasis: "longitude" },
        alt: "Globe with the prime meridian and several meridians of longitude running from pole to pole.",
      },
    },
    {
      type: "question",
      question: {
        id: "nav2-meridian-measures",
        format: "multiple-choice",
        conceptIds: ["meridians-longitude"],
        prompt: "What do meridians of longitude measure?",
        options: [
          { id: "east-west", text: "How far east or west a place is from the prime meridian" },
          {
            id: "north-south",
            text: "How far north or south a place is from the equator",
            feedback: "That is latitude, measured with parallels that run east and west.",
          },
          {
            id: "height",
            text: "How high a place is above sea level",
            feedback: "Height above sea level is elevation. Latitude and longitude only describe position across the surface.",
          },
          {
            id: "variation",
            text: "The difference between true north and magnetic north",
            feedback: "That is magnetic variation, which you will meet in Lesson 5.",
          },
        ],
        answer: "east-west",
        explanation:
          "Meridians run from pole to pole, and longitude counts how far east or west of the prime meridian at Greenwich a place is, up to 180°.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "reading-coordinates",
      title: "Writing a position",
      body: [
        "A position is written as **latitude first, then longitude**. Each degree divides into **60 minutes**, written with the symbol ', and each minute into 60 seconds. For example, **N 40°30' W 105°15'** means 40 degrees 30 minutes north and 105 degrees 15 minutes west.",
        "Thirty minutes is half a degree, so 40°30' is the same as 40.5°. Every point in the **contiguous United States** (the 48 states that border each other) has **north latitude** and **west longitude**.",
      ],
      visual: {
        name: "globe-grid",
        props: { mark: { lat: 40.5, lon: -105.25 } },
        alt: "Globe with a marked position at about 40.5 degrees north, 105.25 degrees west, in the western United States.",
      },
      callouts: [
        {
          kind: "example",
          title: "Reading it aloud",
          text: "N 40°30' W 105°15' is read as 'forty degrees thirty minutes north, one hundred five degrees fifteen minutes west.' That point is in northern Colorado.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav2-match-coordinates",
        format: "match",
        conceptIds: ["coordinate-notation", "parallels-latitude"],
        prompt: "Match each part of a position with its meaning.",
        pairs: [
          { id: "n40", term: "N 40°", definition: "40 degrees north of the equator" },
          { id: "w105", term: "W 105°", definition: "105 degrees west of the prime meridian" },
          { id: "thirty-min", term: "30'", definition: "30 minutes, which is half of one degree" },
          { id: "zero-lat", term: "0° latitude", definition: "The equator" },
        ],
        explanation:
          "Latitude is given first with N or S, then longitude with E or W. Minutes split each degree into 60 parts, so 30' is half a degree.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "latitude-as-a-ruler",
      title: "Latitude is a built-in ruler",
      body: [
        "Parallels are evenly spaced, so latitude doubles as a distance scale. **One degree of latitude is about 60 NM** anywhere on Earth, which makes **one minute of latitude about 1 NM**. That is where the nautical mile comes from.",
        "To find the distance between two points on the same meridian, find the difference in their latitudes and convert it: each degree is 60 NM and each minute is 1 NM.",
      ],
      visual: {
        name: "globe-grid",
        props: { emphasis: "latitude" },
        alt: "Globe with evenly spaced parallels of latitude stacked from the equator toward the poles.",
      },
      callouts: [
        {
          kind: "example",
          title: "Counting minutes",
          text: "N 41°00' and N 40°15' on the same meridian are 45 minutes of latitude apart, so they are about 45 NM apart.",
        },
        {
          kind: "simplified",
          text: "Earth is not a perfect sphere, so a degree of latitude changes very slightly between the equator and the poles. 60 NM is close enough for flight planning.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav2-meridian-distance",
        format: "numeric",
        conceptIds: ["latitude-distance"],
        prompt: "Two points lie on the same meridian. How far apart are they? Round to the nearest whole NM.",
        given: [
          { label: "Point A", value: "N 40°30' W 100°00'" },
          { label: "Point B", value: "N 38°00' W 100°00'" },
          { label: "1° of latitude", value: "about 60 NM" },
        ],
        answer: 150,
        tolerance: 2,
        unit: "NM",
        explanation:
          "The latitudes differ by 2°30', which is 2.5°. At 60 NM per degree, 2.5 × 60 = 150 NM. Counting minutes works too: 150 minutes is about 150 NM.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "longitude-shrinks",
      title: "Longitude is not a ruler",
      body: [
        "Meridians squeeze together as they approach the poles. At the equator a degree of longitude is about 60 NM, but at 40° N it is only about 46 NM, and at the poles it shrinks to nothing.",
        "So do not treat minutes of longitude as nautical miles. To measure distance on a chart, use the minute marks of latitude along a meridian, the chart's distance scale or your plotter.",
      ],
      visual: {
        name: "globe-grid",
        props: { emphasis: "longitude" },
        alt: "Globe with meridians that are widely spaced at the equator and meet at the poles.",
      },
    },
    {
      type: "question",
      question: {
        id: "nav2-longitude-degree-tf",
        format: "true-false",
        conceptIds: ["latitude-distance", "meridians-longitude"],
        prompt: "A degree of longitude covers about 60 NM everywhere on Earth.",
        answer: false,
        explanation:
          "False. A degree of longitude is about 60 NM only at the equator. Meridians get closer together toward the poles, so the distance shrinks to zero there.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "nav2-no-plotter-scenario",
        format: "scenario",
        conceptIds: ["latitude-distance"],
        scenario:
          "Sam is planning a flight at home and wants to double-check a distance, but his plotter is at the flight school. His sectional chart has small tick marks every minute along both the meridians and the parallels.",
        prompt: "Which tick marks should Sam use as a nautical-mile scale?",
        options: [
          { id: "meridian-ticks", text: "The minute marks along a meridian, because each minute of latitude is about 1 NM" },
          {
            id: "parallel-ticks",
            text: "The minute marks along a parallel, because each minute of longitude is about 1 NM",
            feedback: "Minutes of longitude shrink away from the equator. In the United States they are well under 1 NM each.",
          },
          {
            id: "either",
            text: "Either set, because all minute marks are the same size",
            feedback: "Only minutes of latitude stay about 1 NM. Minutes of longitude get shorter toward the poles.",
          },
          {
            id: "guess",
            text: "Neither; estimate by eye instead",
            feedback: "The latitude marks give a reliable scale, so there is no need to guess.",
          },
        ],
        answer: "meridian-ticks",
        explanation:
          "Minutes of latitude, marked along the meridians, are each about 1 NM wherever you are. Sam can lay a strip of paper on his course line and measure it against those marks.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "nav2-p-identify-prime-meridian",
      format: "identify",
      conceptIds: ["meridians-longitude"],
      prompt: "Select the prime meridian.",
      visual: {
        name: "globe-grid",
        props: {},
        alt: "Globe with parallels and meridians that can each be selected.",
      },
      answer: "prime-meridian",
      explanation:
        "The prime meridian is the 0° line of longitude through Greenwich, England. Longitudes east and west are measured from it.",
      difficulty: 1,
    },
    {
      id: "nav2-p-latitude-range",
      format: "multiple-choice",
      conceptIds: ["parallels-latitude"],
      prompt: "What is the highest latitude a place can have?",
      options: [
        { id: "ninety", text: "90°, at either pole" },
        {
          id: "one-eighty",
          text: "180°",
          feedback: "180° is the largest longitude. Latitude only goes up to 90° north or south.",
        },
        {
          id: "three-sixty",
          text: "360°",
          feedback: "360° is a full circle of direction. Latitude stops at 90° at each pole.",
        },
        {
          id: "sixty",
          text: "60°",
          feedback: "Parts of Alaska and Norway lie north of 60°. Latitude continues up to 90° at the pole.",
        },
      ],
      answer: "ninety",
      explanation: "Latitude starts at 0° at the equator and reaches 90° N at the North Pole and 90° S at the South Pole.",
      difficulty: 1,
    },
    {
      id: "nav2-p-farthest-north",
      format: "multiple-choice",
      conceptIds: ["coordinate-notation"],
      prompt: "Which of these positions is farthest north?",
      options: [
        { id: "a", text: "N 40°05' W 98°10'" },
        {
          id: "b",
          text: "N 39°50' W 96°30'",
          feedback: "39°50' is 15 minutes south of 40°05'.",
        },
        {
          id: "c",
          text: "N 39°58' W 100°45'",
          feedback: "A larger longitude puts a place farther west, not farther north. 39°58' is still south of 40°05'.",
        },
      ],
      answer: "a",
      explanation:
        "Only latitude, the first number, tells you how far north a place is. N 40°05' is the highest latitude of the three.",
      difficulty: 2,
    },
    {
      id: "nav2-p-decimal-to-minutes",
      format: "numeric",
      conceptIds: ["coordinate-notation"],
      prompt: "A latitude is written as 40.25° N. How many minutes past 40° is that? Enter a whole number of minutes.",
      given: [
        { label: "Latitude", value: "40.25° N" },
        { label: "1 degree", value: "60 minutes" },
      ],
      answer: 15,
      tolerance: 0,
      unit: "minutes",
      explanation: "0.25 of a degree is 0.25 × 60 = 15 minutes, so 40.25° N is the same as N 40°15'.",
      difficulty: 2,
    },
    {
      id: "nav2-p-meridian-distance",
      format: "numeric",
      conceptIds: ["latitude-distance"],
      prompt: "Two points lie on the same meridian. How far apart are they? Round to the nearest whole NM.",
      given: [
        { label: "Point A", value: "N 41°15' W 90°00'" },
        { label: "Point B", value: "N 42°45' W 90°00'" },
        { label: "1° of latitude", value: "about 60 NM" },
      ],
      answer: 90,
      tolerance: 2,
      unit: "NM",
      explanation:
        "The latitudes differ by 1°30', which is 90 minutes. Each minute of latitude is about 1 NM, so the points are about 90 NM apart.",
      difficulty: 2,
    },
    {
      id: "nav2-p-longitude-north",
      format: "multiple-choice",
      conceptIds: ["latitude-distance"],
      prompt:
        "Compared with a degree of longitude at the equator, how long is a degree of longitude near the northern border of the contiguous United States?",
      options: [
        { id: "shorter", text: "Shorter, because meridians get closer together away from the equator" },
        {
          id: "same",
          text: "The same, about 60 NM",
          feedback: "That is true for degrees of latitude, not longitude. Meridians converge toward the poles.",
        },
        {
          id: "longer",
          text: "Longer, because the globe is wider there",
          feedback: "The globe is widest at the equator. Circles of latitude get smaller toward the poles.",
        },
        {
          id: "zero",
          text: "Zero, because the meridians have already met",
          feedback: "Meridians only meet at the poles. Near the US border they are closer together, but not touching.",
        },
      ],
      answer: "shorter",
      explanation:
        "Meridians are widest apart at the equator and meet at the poles. Near 49° N a degree of longitude is roughly two-thirds as long as at the equator.",
      difficulty: 3,
    },
  ],
};

export default lesson;
