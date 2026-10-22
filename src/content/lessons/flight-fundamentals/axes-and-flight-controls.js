import { AFH, PHAK } from "../../references";

const lesson = {
  id: "axes-and-flight-controls",
  subjectId: "flight-fundamentals",
  order: 5,
  title: "Aircraft Axes and Flight Controls",
  summary: "Learn the three axes an airplane rotates around and the controls that move it about each one.",
  objective:
    "Name the three axes of flight, explain how the ailerons, elevator and rudder rotate the airplane about them, and describe what flaps and trim tabs do.",
  estimatedMinutes: 8,
  concepts: [
    {
      id: "three-axes",
      label: "The three axes of flight",
      description:
        "Three imaginary lines through the center of gravity that the airplane rotates around: longitudinal, lateral and vertical.",
    },
    {
      id: "ailerons",
      label: "Ailerons",
      description:
        "Hinged surfaces on the outer trailing edge of each wing that move in opposite directions to roll the airplane.",
    },
    {
      id: "elevator",
      label: "Elevator",
      description: "The hinged surface on the back of the horizontal stabilizer that pitches the nose up or down.",
    },
    {
      id: "rudder",
      label: "Rudder",
      description: "The hinged surface on the vertical stabilizer, moved with the pedals, that yaws the nose left or right.",
    },
    {
      id: "secondary-controls",
      label: "Flaps and trim",
      description:
        "Flaps add lift and drag for slower, steeper approaches, and trim tabs relieve the pilot of holding control pressure.",
    },
  ],
  references: [
    { ...PHAK, section: "Chapter 5: Aerodynamics of Flight" },
    { ...PHAK, section: "Chapter 6: Flight Controls" },
    { ...AFH, section: "Chapter 3: Basic Flight Maneuvers" },
  ],
  steps: [
    {
      type: "concept",
      id: "three-axes-of-flight",
      title: "Three axes through one point",
      body: [
        "An airplane in flight can rotate in three different ways. Each rotation happens around an imaginary line called an **axis**, and all three axes pass through the airplane's **center of gravity (CG)**, the point where its weight balances.",
        "The **longitudinal axis** runs from nose to tail; rotating around it is **roll**. The **lateral axis** runs from wingtip to wingtip; rotating around it is **pitch**. The **vertical axis** runs from top to bottom; rotating around it is **yaw**.",
      ],
      visual: {
        name: "axes",
        props: { showLabels: true },
        alt: "Three-quarter view of a training airplane with the longitudinal, lateral and vertical axes crossing at the center of gravity.",
      },
      callouts: [
        {
          kind: "example",
          title: "Use your head",
          text: "Nod your head yes and you are pitching. Shake it no and you are yawing. Tilt an ear toward your shoulder and you are rolling. All three motions pivot around one point, just as an airplane's do around its CG.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff5-identify-roll-axis",
        format: "identify",
        conceptIds: ["three-axes"],
        prompt: "Select the axis the airplane rotates around when it rolls.",
        visual: {
          name: "axes",
          props: { showLabels: false },
          alt: "Three-quarter view of a training airplane with three unlabeled axes crossing at the center of gravity.",
        },
        answer: "longitudinal",
        explanation:
          "Roll is rotation around the longitudinal axis, which runs from the nose to the tail. As the airplane rolls, one wing rises while the other drops.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "ailerons-roll",
      title: "Ailerons roll the airplane",
      body: [
        "The **ailerons** are hinged surfaces on the outer part of each wing's trailing edge. They are linked so they always move in **opposite directions**: when one goes up, the other goes down.",
        "Turn the control yoke (or move the stick) to the left and the **left aileron rises** while the right aileron lowers. The lowered aileron adds camber and lift to the right wing, and the raised aileron reduces lift on the left wing. The airplane rolls left about its longitudinal axis.",
      ],
      visual: {
        name: "aircraft-top",
        props: { deflect: "roll-left", showLabels: true },
        alt: "Top view of the trainer with the left aileron raised and the right aileron lowered for a roll to the left.",
      },
      callouts: [
        {
          kind: "note",
          title: "A handy check",
          text: "The airplane always rolls toward the side whose aileron is up. The raised aileron spoils a little lift on that wing, so that wing goes down.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff5-yoke-left-ailerons",
        format: "multiple-choice",
        conceptIds: ["ailerons"],
        prompt: "A pilot turns the control yoke to the left. What do the ailerons do?",
        options: [
          { id: "left-up", text: "The left aileron rises and the right aileron lowers" },
          {
            id: "left-down",
            text: "The left aileron lowers and the right aileron rises",
            feedback: "That would add lift to the left wing and roll the airplane right, the opposite of what the pilot wants.",
          },
          {
            id: "both-up",
            text: "Both ailerons rise together",
            feedback: "Ailerons always move in opposite directions. Moving together, they would not roll the airplane.",
          },
          {
            id: "both-down",
            text: "Both ailerons lower together",
            feedback: "Surfaces that lower together on both wings, like flaps, do not roll the airplane. Ailerons move opposite each other.",
          },
        ],
        answer: "left-up",
        explanation:
          "Turning left raises the left aileron and lowers the right one. The right wing gains lift, the left wing loses some, and the airplane rolls to the left.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "elevator-pitch",
      title: "The elevator pitches the nose",
      body: [
        "The **elevator** is hinged to the back of the **horizontal stabilizer**, the small fixed wing on the tail. It rotates the airplane about the **lateral axis**, which is pitch.",
        "Pull the yoke back and the elevator's trailing edge moves **up**. This changes the shape of the tail so the air pushes the tail **down**, and because the airplane pivots around its CG, the nose rises. Push the yoke forward and the opposite happens: the elevator lowers, the tail rises and the nose pitches down.",
      ],
      visual: {
        name: "aircraft-side",
        props: { highlight: "elevator", showLabels: true },
        alt: "Side view of the trainer with the elevator on the back edge of the horizontal stabilizer highlighted.",
      },
      callouts: [
        {
          kind: "note",
          title: "Stabilators",
          text: "Some trainers have a stabilator, a one-piece horizontal tail that pivots as a whole. It does the same job as an elevator.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff5-pull-back-tf",
        format: "true-false",
        conceptIds: ["elevator"],
        prompt: "Pulling the control yoke back lowers the elevator, which lifts the tail and points the nose down.",
        answer: false,
        explanation:
          "False. Pulling back raises the elevator. The tail is pushed down, and the nose pitches up about the lateral axis.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "rudder-yaw",
      title: "The rudder yaws the nose",
      body: [
        "The **rudder** is hinged to the back of the **vertical stabilizer**. The pilot moves it with two **rudder pedals** on the floor, and it rotates the airplane about the **vertical axis**, which is yaw.",
        "Press the left pedal and the rudder swings left. The air pushes the tail to the right, so the nose **yaws left**. Press the right pedal and the nose yaws right. In flight, the rudder is not what turns the airplane; its main job is keeping the nose lined up with the flight path, as the next lesson shows.",
      ],
      visual: {
        name: "aircraft-side",
        props: { highlight: "rudder", showLabels: true },
        alt: "Side view of the trainer with the rudder on the back edge of the vertical stabilizer highlighted.",
      },
      callouts: [
        {
          kind: "note",
          title: "On the ground too",
          text: "In many trainers the rudder pedals also steer the nosewheel while taxiing, and pressing the tops of the pedals works the brakes.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff5-match-controls",
        format: "match",
        conceptIds: ["ailerons", "elevator", "rudder", "three-axes"],
        prompt: "Match each primary flight control with the motion it produces.",
        pairs: [
          { id: "ailerons", term: "Ailerons", definition: "Roll about the longitudinal axis" },
          { id: "elevator", term: "Elevator", definition: "Pitch about the lateral axis" },
          { id: "rudder", term: "Rudder", definition: "Yaw about the vertical axis" },
        ],
        explanation:
          "Each primary control works around one axis: ailerons for roll, elevator for pitch and rudder for yaw. All three axes meet at the center of gravity.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "flaps-and-trim",
      title: "Flaps and trim",
      body: [
        "**Flaps** are hinged panels on the **inboard** trailing edge of each wing, between the fuselage and the ailerons. Unlike ailerons, both flaps move **down together**. Extending them increases both **lift and drag**, so the airplane can fly a slower approach and a **steeper descent** without picking up speed.",
        "A **trim tab** is a small hinged tab on the trailing edge of a control surface, often the elevator. The pilot sets it with a trim wheel so the airplane holds its attitude without constant pushing or pulling. Trim **relieves control pressure**; it does not replace flying the airplane.",
      ],
      visual: {
        name: "aircraft-top",
        props: { highlight: "flaps", showLabels: true },
        alt: "Top view of the trainer with the flaps on the inboard trailing edge of each wing highlighted.",
      },
      callouts: [
        {
          kind: "example",
          title: "Watch from the window",
          text: "Next time you fly on an airliner, watch the back of the wing as you approach the airport. Large flaps slide out and down so the jet can fly slowly enough to land.",
        },
        {
          kind: "safety",
          text: "Flaps may only be extended below a maximum speed set by the manufacturer. The airspeed indicator marks this speed range, as you will see in the instruments lesson.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff5-roll-direction",
        format: "image-choice",
        conceptIds: ["ailerons", "three-axes"],
        prompt: "The ailerons on this airplane are deflected as shown. Which way will it roll?",
        visual: {
          name: "aircraft-top",
          props: { deflect: "roll-right" },
          alt: "Top view of the trainer with the right aileron raised and the left aileron lowered.",
        },
        options: [
          { id: "right", text: "It will roll to the right" },
          {
            id: "left",
            text: "It will roll to the left",
            feedback: "The airplane rolls toward the raised aileron. Here the right aileron is up, so the right wing goes down.",
          },
          {
            id: "pitch-up",
            text: "It will pitch nose up",
            feedback: "Pitch is controlled by the elevator on the tail. The surfaces moved here are on the wings.",
          },
          {
            id: "yaw-right",
            text: "It will yaw to the right without rolling",
            feedback: "Yaw is the rudder's job. Ailerons moving opposite each other roll the airplane.",
          },
        ],
        answer: "right",
        explanation:
          "The lowered left aileron adds lift to the left wing, and the raised right aileron reduces lift on the right wing. The left wing rises and the airplane rolls right.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "ff5-steep-approach-scenario",
        format: "scenario",
        conceptIds: ["secondary-controls"],
        scenario:
          "Diego is on approach to a runway with tall trees just before it. He is flying at his target approach speed, but he is too high. He needs to descend more steeply without speeding up.",
        prompt: "Which action will help him most?",
        options: [
          { id: "flaps", text: "Extend more flaps, staying within the flap speed range" },
          {
            id: "nose-down",
            text: "Push the nose down steeply",
            feedback: "Pointing the nose down without adding drag would make the airplane speed up, which Diego is trying to avoid.",
          },
          {
            id: "trim",
            text: "Roll in nose-down trim",
            feedback: "Trim only relieves control pressure. It does not add the drag needed for a steeper descent at the same speed.",
          },
          {
            id: "power",
            text: "Add power",
            feedback: "More power would make the descent shallower, not steeper.",
          },
        ],
        answer: "flaps",
        explanation:
          "Flaps increase lift and drag, letting the airplane descend at a steeper angle without speeding up. If the approach still is not working out, going around and trying again is always a safe choice.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "ff5-p-yaw-axis",
      format: "multiple-choice",
      conceptIds: ["three-axes"],
      prompt: "What is rotation about the vertical axis called?",
      options: [
        { id: "yaw", text: "Yaw" },
        { id: "roll", text: "Roll", feedback: "Roll is rotation about the longitudinal axis, which runs from nose to tail." },
        { id: "pitch", text: "Pitch", feedback: "Pitch is rotation about the lateral axis, which runs from wingtip to wingtip." },
      ],
      answer: "yaw",
      explanation:
        "Yaw is rotation about the vertical axis, which runs from the top to the bottom of the airplane through the CG. The nose swings left or right.",
      difficulty: 1,
    },
    {
      id: "ff5-p-identify-ailerons",
      format: "identify",
      conceptIds: ["ailerons"],
      prompt: "Select the control surfaces that roll the airplane.",
      visual: {
        name: "aircraft-top",
        props: {},
        alt: "Top view of the trainer with lettered markers on its wing and tail surfaces.",
      },
      answer: "ailerons",
      explanation:
        "The ailerons sit on the outer trailing edge of each wing. Moving in opposite directions, they roll the airplane about its longitudinal axis.",
      difficulty: 1,
    },
    {
      id: "ff5-p-identify-elevator",
      format: "identify",
      conceptIds: ["elevator"],
      prompt: "Select the control surface that moves when the pilot pulls the yoke back.",
      visual: {
        name: "aircraft-side",
        props: {},
        alt: "Side view of the trainer with lettered markers on its major parts and tail surfaces.",
      },
      answer: "elevator",
      explanation:
        "Pulling the yoke back raises the elevator, the hinged surface on the back of the horizontal stabilizer. The tail goes down and the nose pitches up.",
      difficulty: 1,
    },
    {
      id: "ff5-p-right-pedal",
      format: "true-false",
      conceptIds: ["rudder"],
      prompt: "Pressing the right rudder pedal swings the airplane's nose to the right.",
      answer: true,
      explanation:
        "True. The right pedal moves the rudder to the right, the air pushes the tail left, and the nose yaws right about the vertical axis.",
      difficulty: 1,
    },
    {
      id: "ff5-p-identify-trim-tab",
      format: "identify",
      conceptIds: ["secondary-controls"],
      prompt: "Select the small surface the pilot adjusts to avoid holding constant pressure on the controls.",
      visual: {
        name: "aircraft-top",
        props: {},
        alt: "Top view of the trainer with lettered markers on its wing and tail surfaces.",
      },
      answer: "trim-tab",
      explanation:
        "A trim tab is a small hinged tab on the trailing edge of a control surface. Set correctly, it holds the airplane's attitude so the pilot does not have to keep pushing or pulling.",
      difficulty: 2,
    },
    {
      id: "ff5-p-flaps-effect",
      format: "multiple-choice",
      conceptIds: ["secondary-controls"],
      prompt: "What happens when a pilot extends the flaps?",
      options: [
        { id: "lift-and-drag", text: "Lift and drag both increase" },
        {
          id: "less-drag",
          text: "Lift increases and drag decreases",
          feedback: "Flaps add drag as well as lift. That extra drag is what allows a steeper descent.",
        },
        {
          id: "rolls",
          text: "The airplane rolls toward the extended flap",
          feedback: "Both flaps extend together, so they do not roll the airplane.",
        },
        {
          id: "drag-only",
          text: "Only drag increases",
          feedback: "Flaps add lift too, which lets the airplane fly more slowly.",
        },
      ],
      answer: "lift-and-drag",
      explanation:
        "Flaps increase both lift and drag. The extra lift allows a slower approach speed, and the extra drag allows a steeper descent.",
      difficulty: 2,
    },
  ],
};

export default lesson;
