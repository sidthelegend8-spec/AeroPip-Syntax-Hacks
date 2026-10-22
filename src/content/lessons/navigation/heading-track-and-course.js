import { PHAK } from "../../references";

const lesson = {
  id: "heading-track-and-course",
  subjectId: "navigation",
  order: 4,
  title: "Heading, Track, and Course",
  summary: "Learn the difference between where you plan to go, where the nose points and where the airplane really goes.",
  objective:
    "Define course, heading, track and drift angle, explain how wind separates them, and measure a true course on a chart with a plotter.",
  estimatedMinutes: 8,
  concepts: [
    {
      id: "course",
      label: "Course",
      description: "The course is the intended path over the ground, and a true course is measured from true north on a chart.",
    },
    {
      id: "heading",
      label: "Heading",
      description: "Heading is the direction the airplane's nose is pointing, measured clockwise from north.",
    },
    {
      id: "track-and-drift",
      label: "Track and drift",
      description:
        "Track is the airplane's actual path over the ground, and drift angle is the angle between heading and track caused by wind.",
    },
    {
      id: "measuring-course",
      label: "Measuring true course",
      description: "A plotter placed on a meridian near the middle of the course line measures the true course on a chart.",
    },
  ],
  references: [{ ...PHAK, section: "Chapter 16: Navigation" }],
  steps: [
    {
      type: "concept",
      id: "course-is-the-plan",
      title: "Course: the planned path",
      body: [
        "Before a flight you draw a line on the chart from where you are to where you want to go. The direction of that line is the **course**: the path you intend to fly over the ground.",
        "Charts are drawn using true north, so a course measured on a chart is a **true course** (TC), counted clockwise from true north like any other direction.",
      ],
      visual: {
        name: "route-map",
        props: { from: "ALD", to: "CDV" },
        alt: "Fictional training area map with a straight route drawn from Alder Field east to Cedar Valley.",
      },
      callouts: [
        {
          kind: "example",
          title: "A course in the training area",
          text: "In this course's fictional training area, Alder Field (ALD) to Cedar Valley (CDV) is about 110 NM, with a true course of about 085°, a little north of due east.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav4-course-definition",
        format: "multiple-choice",
        conceptIds: ["course"],
        prompt: "In navigation, what is the course?",
        options: [
          { id: "intended-path", text: "The path you intend to fly over the ground" },
          {
            id: "nose",
            text: "The direction the airplane's nose is pointing",
            feedback: "That is the heading. In a wind, heading and course are often different.",
          },
          {
            id: "actual-path",
            text: "The path the airplane actually flew over the ground",
            feedback: "That is the track. The course is the plan; the track is what really happened.",
          },
          {
            id: "wind",
            text: "The direction the wind is blowing from",
            feedback: "Wind direction is reported separately. The course is the line you plan to follow.",
          },
        ],
        answer: "intended-path",
        explanation:
          "The course is your planned path over the ground, the line you draw on the chart. Measured from true north, it is the true course.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "heading-is-the-nose",
      title: "Heading: where the nose points",
      body: [
        "**Heading** is the direction the airplane's nose is pointing, in degrees clockwise from north. It is what you hold in flight by watching the heading indicator or the compass.",
        "In **calm wind**, an airplane goes exactly where its nose points. Hold a heading equal to your course and you fly straight down the course line, so heading, track and course are all the same.",
      ],
      visual: {
        name: "compass-rose",
        props: { heading: 85, course: 85 },
        alt: "Compass rose with the nose pointer and the dashed course line both pointing to 085°.",
      },
    },
    {
      type: "question",
      question: {
        id: "nav4-rose-heading-course",
        format: "image-choice",
        conceptIds: ["heading", "course"],
        prompt: "The pointer shows where the nose points, and the dashed line shows the planned course. Which readout matches?",
        visual: {
          name: "compass-rose",
          props: { heading: 70, course: 85 },
          alt: "Compass rose with the nose pointer at 070° and a dashed course line at 085°, slightly clockwise of the pointer.",
        },
        options: [
          { id: "h070-c085", text: "Heading 070°, course 085°" },
          {
            id: "h085-c070",
            text: "Heading 085°, course 070°",
            feedback: "These are swapped. The pointer is the nose, so it shows heading; the dashed line shows course.",
          },
          {
            id: "h070-c070",
            text: "Heading 070°, course 070°",
            feedback: "The pointer and the dashed line point in different directions, so heading and course differ here.",
          },
          {
            id: "h160-c085",
            text: "Heading 160°, course 085°",
            feedback: "160° is south of east. The pointer is a little north of east.",
          },
        ],
        answer: "h070-c085",
        explanation:
          "The nose pointer is at 070° and the course line is at 085°. Heading and course differ like this when a pilot points the nose into a wind, as you will see next.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "track-and-drift",
      title: "Track and drift",
      body: [
        "Wind moves the whole mass of air, and the airplane moves with it. So the airplane's actual path over the ground, called its **track** (or ground track), can differ from where the nose points.",
        "The angle between the heading and the track is the **drift angle**. A wind from the left pushes you to the right of your heading, and a wind from the right pushes you to the left.",
      ],
      visual: {
        name: "compass-rose",
        props: { heading: 85, windFrom: 360 },
        alt: "Compass rose with the nose pointer at 085° and a wind arrow blowing from the north.",
      },
      callouts: [
        {
          kind: "example",
          title: "Drifting in the training area",
          text: "In the fictional training area, you hold heading 085° at 105 kt with a wind from 360° at 20 kt. The north wind pushes you south, so your track works out to about 096°: a drift angle of about 11° to the right.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav4-drift-angle",
        format: "numeric",
        conceptIds: ["track-and-drift"],
        prompt:
          "A pilot holds heading 140°. Checkpoints show the airplane's track over the ground is 132°. What is the drift angle? Enter the number of degrees only.",
        given: [
          { label: "Heading", value: "140°" },
          { label: "Track", value: "132°" },
        ],
        answer: 8,
        tolerance: 0,
        unit: "°",
        explanation:
          "Drift angle is the difference between heading and track: 140 minus 132 = 8°. The track is less than the heading, so the wind is pushing the airplane to the left.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "pointing-into-the-wind",
      title: "Pointing into the wind",
      body: [
        "To make your track follow the course line, you turn the nose slightly **into the wind**. The wind's push and the angled nose cancel out, and the airplane **crabs** along the course line, flying a little sideways.",
        "This diagram is a **wind triangle**. One side is your heading and true airspeed, one is the wind, and the third is the track and groundspeed that result. Working out the exact angle, called the wind correction angle, comes in the next lesson.",
      ],
      visual: {
        name: "wind-triangle",
        props: { course: 85, tas: 105, windFrom: 360, windSpeed: 20 },
        alt: "Wind triangle for a true course of 085° and a 20 kt wind from the north, with the heading vector angled left of the course line.",
      },
    },
    {
      type: "question",
      question: {
        id: "nav4-identify-heading-vector",
        format: "identify",
        conceptIds: ["heading", "track-and-drift"],
        prompt: "Select the vector that shows the airplane's heading and true airspeed.",
        visual: {
          name: "wind-triangle",
          props: { course: 85, tas: 105, windFrom: 360, windSpeed: 20 },
          alt: "Wind triangle with three selectable parts: the course line, the heading vector and the wind vector.",
        },
        answer: "heading-vector",
        explanation:
          "The heading vector shows where the nose points and how fast the airplane moves through the air. Adding the wind vector to it gives the path over the ground.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "measuring-true-course",
      title: "Measuring a true course",
      body: [
        "To measure a true course, draw a straight line from departure to destination. Place the center hole of your **plotter** on a **meridian** near the middle of the line, line up the straight edge with the course line, and read the course where the meridian crosses the scale.",
        "Why the middle? On a sectional the meridians lean slightly toward each other, so a straight line crosses each one at a slightly different angle. The midpoint gives the best average.",
        "Plotter scales show two numbers at each mark, such as 085 and 265. Always check that your answer makes sense: a flight toward the east must have a course near 090°.",
      ],
      visual: {
        name: "compass-rose",
        props: { course: 85 },
        alt: "Compass rose with a dashed course line at 085°, a little north of east.",
      },
      callouts: [
        {
          kind: "simplified",
          text: "For courses close to north or south, a meridian runs almost along the course line, so pilots measure against a parallel of latitude instead, using the plotter's small inner scale. This lesson sticks to the meridian method.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "nav4-measure-order",
        format: "order",
        conceptIds: ["measuring-course"],
        prompt: "Put the steps for measuring a true course on a chart in order.",
        items: [
          { id: "draw-line", text: "Draw a straight line from the departure airport to the destination" },
          { id: "center-meridian", text: "Place the plotter's center hole on a meridian near the middle of the line" },
          { id: "align-edge", text: "Line up the plotter's straight edge with the course line" },
          { id: "read-scale", text: "Read the true course where the meridian crosses the plotter's scale" },
          { id: "sanity-check", text: "Check that the number makes sense for the direction of flight" },
        ],
        explanation:
          "Draw the line first, then measure it at a meridian near the midpoint and read the scale. The final common-sense check catches the most common mistake, reading the opposite number on the scale.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "nav4-reciprocal-scenario",
        format: "scenario",
        conceptIds: ["measuring-course"],
        scenario:
          "Leo measures the course from Alder Field to Cedar Valley in the fictional training area. Cedar Valley lies east of Alder Field, but his plotter reading says 265°.",
        prompt: "What should Leo conclude?",
        options: [
          {
            id: "use-085",
            text: "He read the opposite number on the scale; the true course is about 085°",
          },
          {
            id: "use-265",
            text: "Trust the plotter and use 265°",
            feedback: "265° points a little south of west, the opposite way. A flight toward the east needs a course near 090°.",
          },
          {
            id: "estimate",
            text: "Plotters are unreliable, so he should estimate the course by eye",
            feedback: "The plotter is fine; it shows two numbers at each mark. Leo simply read the wrong one.",
          },
          {
            id: "magnetic",
            text: "265° must be the magnetic course, so the true course is different",
            feedback: "A plotter measures true course from the chart. Variation in the training area is only 8°, nowhere near 180°.",
          },
        ],
        answer: "use-085",
        explanation:
          "085° and 265° are exactly opposite each other, and both sit at the same mark on a plotter. Checking the direction of flight shows the true course is about 085°.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "nav4-p-calm-wind-tf",
      format: "true-false",
      conceptIds: ["heading", "track-and-drift"],
      prompt: "In calm wind, an airplane holding a heading equal to its true course will track along the course line.",
      answer: true,
      explanation:
        "True. With no wind to push it sideways, the airplane goes where its nose points, so heading, track and course all match.",
      difficulty: 1,
    },
    {
      id: "nav4-p-track-definition",
      format: "multiple-choice",
      conceptIds: ["track-and-drift"],
      prompt: "What is the airplane's track?",
      options: [
        { id: "actual-path", text: "The actual path the airplane makes over the ground" },
        {
          id: "planned-path",
          text: "The path you planned on the chart",
          feedback: "That is the course. The track is what really happens, which wind can change.",
        },
        {
          id: "nose-direction",
          text: "The direction the nose is pointing",
          feedback: "That is the heading. Wind can make the track differ from the heading.",
        },
      ],
      answer: "actual-path",
      explanation: "The track, or ground track, is where the airplane really goes over the ground after the wind has had its effect.",
      difficulty: 1,
    },
    {
      id: "nav4-p-match-terms",
      format: "match",
      conceptIds: ["course", "heading", "track-and-drift"],
      prompt: "Match each term with its description.",
      pairs: [
        { id: "course", term: "Course", definition: "The intended path over the ground" },
        { id: "heading", term: "Heading", definition: "The direction the nose is pointing" },
        { id: "track", term: "Track", definition: "The actual path over the ground" },
        { id: "drift", term: "Drift angle", definition: "The angle between heading and track caused by wind" },
      ],
      explanation:
        "Course is the plan, heading is where the nose points and track is where you really go. Wind creates the drift angle between heading and track.",
      difficulty: 2,
    },
    {
      id: "nav4-p-midpoint-meridian",
      format: "multiple-choice",
      conceptIds: ["measuring-course"],
      prompt: "Why do pilots measure a true course at a meridian near the middle of the course line?",
      options: [
        {
          id: "converge",
          text: "Meridians lean toward each other, so the line's angle changes slightly along its length",
        },
        {
          id: "magnetic",
          text: "The middle meridian points to magnetic north",
          feedback: "Meridians run to the geographic poles, so they always show true north.",
        },
        {
          id: "shorter",
          text: "It makes the route shorter",
          feedback: "Where you measure does not change the length of the route, only the accuracy of the angle you read.",
        },
        {
          id: "required",
          text: "Plotters only fit on the middle meridian",
          feedback: "A plotter fits on any meridian. The middle one is chosen because it gives the best average angle.",
        },
      ],
      answer: "converge",
      explanation:
        "On a sectional the meridians converge toward the pole, so a straight line crosses each one at a slightly different angle. Measuring near the midpoint gives the best average for the whole route.",
      difficulty: 2,
    },
    {
      id: "nav4-p-drift-numeric",
      format: "numeric",
      conceptIds: ["track-and-drift"],
      prompt: "A pilot holds heading 270°, and the track over the ground is 276°. What is the drift angle? Enter the number of degrees only.",
      given: [
        { label: "Heading", value: "270°" },
        { label: "Track", value: "276°" },
      ],
      answer: 6,
      tolerance: 0,
      unit: "°",
      explanation:
        "Drift angle is the difference between heading and track: 276 minus 270 = 6°. The track is to the right of the heading, so the wind is coming from the left, from the south.",
      difficulty: 2,
    },
    {
      id: "nav4-p-drifting-left-scenario",
      format: "scenario",
      conceptIds: ["track-and-drift", "heading"],
      scenario:
        "Ana is flying a true course of 085° and holding heading 085° exactly. Each checkpoint passes a little to her right, which shows she is drifting to the left of the course line.",
      prompt: "What is the best explanation and response?",
      options: [
        {
          id: "wind-right",
          text: "A wind from her right is pushing her left; she should turn slightly right, into the wind, to get back on course",
        },
        {
          id: "compass-broken",
          text: "Her compass must be broken, so she should ignore it",
          feedback: "The heading can be exactly right while wind pushes the airplane sideways. That is drift, not a broken compass.",
        },
        {
          id: "turn-left",
          text: "She should turn further left to follow the drift",
          feedback: "Turning left would take her even farther from the course line. She needs to point into the wind.",
        },
        {
          id: "keep-going",
          text: "Holding heading 085° is all that matters, so no change is needed",
          feedback: "Holding a heading does not guarantee the track. Wind is moving her off the course line.",
        },
      ],
      answer: "wind-right",
      explanation:
        "With a course of 085°, a wind from the south side is on her right and pushes her north, to the left. Pointing the nose a little right, into the wind, brings her track back to the course line.",
      difficulty: 3,
    },
  ],
};

export default lesson;
