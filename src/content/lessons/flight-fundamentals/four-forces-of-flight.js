import { PHAK } from "../../references";

const lesson = {
  id: "four-forces-of-flight",
  subjectId: "flight-fundamentals",
  order: 2,
  title: "The Four Forces of Flight",
  summary: "Meet lift, weight, thrust and drag, see which way each one acts, and find out what happens when they balance.",
  objective:
    "Name the four forces of flight, describe the direction each one acts, and explain how balanced and unbalanced forces affect an airplane's speed and flight path.",
  estimatedMinutes: 7,
  concepts: [
    {
      id: "four-forces-overview",
      label: "The four forces",
      description: "Lift, weight, thrust and drag are the four forces that act on every airplane in flight.",
    },
    {
      id: "force-directions",
      label: "Direction of each force",
      description:
        "Lift acts perpendicular to the relative wind, weight toward the center of the earth, thrust forward and drag rearward.",
    },
    {
      id: "forces-in-equilibrium",
      label: "Forces in steady flight",
      description: "In steady, unaccelerated flight the opposing forces balance: lift equals weight and thrust equals drag.",
    },
    {
      id: "force-imbalance",
      label: "When forces are unbalanced",
      description: "When opposing forces are unequal, the airplane speeds up, slows down or changes its flight path.",
    },
  ],
  references: [
    { ...PHAK, section: "Chapter 4: Principles of Flight" },
    { ...PHAK, section: "Chapter 5: Aerodynamics of Flight" },
  ],
  steps: [
    {
      type: "concept",
      id: "meet-the-four-forces",
      title: "Meet the four forces",
      body: [
        "Every moment an airplane is flying, four forces act on it: **lift**, **weight**, **thrust** and **drag**. They work in two opposing pairs: lift against weight, and thrust against drag.",
        "**Lift** is produced mostly by the wings and holds the airplane up. **Weight** is the pull of gravity on the airplane and everything in it. **Thrust**, from the engine and propeller, moves the airplane forward. **Drag** is the air's resistance to that motion.",
      ],
      visual: {
        name: "four-forces",
        props: { state: "level", showLabels: true },
        alt: "Side view of an airplane in level flight with labeled arrows for lift pointing up, weight down, thrust forward and drag rearward.",
      },
    },
    {
      type: "question",
      question: {
        id: "ff2-match-force-sources",
        format: "match",
        conceptIds: ["four-forces-overview"],
        prompt: "Match each force with what produces it.",
        pairs: [
          { id: "lift", term: "Lift", definition: "Produced mainly by the wings as air flows around them" },
          { id: "weight", term: "Weight", definition: "The pull of gravity on the airplane and everything aboard" },
          { id: "thrust", term: "Thrust", definition: "Produced by the engine turning the propeller" },
          { id: "drag", term: "Drag", definition: "The air resisting the airplane's motion through it" },
        ],
        explanation:
          "Each force has its own source. Remembering where each one comes from makes it easier to picture how a pilot can change them.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "which-way-forces-act",
      title: "Which way each force acts",
      body: [
        "**Lift** acts perpendicular (at a right angle) to the relative wind. In straight-and-level flight, that means straight up. **Drag** acts rearward, parallel to the relative wind, holding the airplane back.",
        "**Weight** always acts straight down toward the center of the earth, whatever the airplane's attitude. Even in a climb, it doesn't tilt with the airplane. **Thrust** pulls the airplane forward along its flight path.",
      ],
      visual: {
        name: "four-forces",
        props: { state: "climb", highlight: "weight" },
        alt: "Airplane in a climb with four force arrows; the highlighted weight arrow still points straight down toward the earth.",
      },
      callouts: [
        {
          kind: "simplified",
          text: "Thrust really acts along the propeller's axis, which is close to, but not always exactly along, the flight path. Treating it as along the flight path keeps the picture simple for now.",
        },
        {
          kind: "note",
          title: "Lift isn't always up",
          text: "Because lift is tied to the relative wind and the wings, it tilts when the airplane banks. That matters a lot in turns, as you'll see when you study load factor.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff2-identify-drag",
        format: "identify",
        conceptIds: ["force-directions"],
        prompt: "Select the arrow that represents drag.",
        visual: {
          name: "four-forces",
          props: { state: "level", showLabels: false },
          alt: "Side view of an airplane in level flight with four unlabeled force arrows pointing up, down, forward and rearward.",
        },
        answer: "drag",
        explanation:
          "Drag points rearward, parallel to the relative wind, directly opposite thrust. It is the air resisting the airplane's motion.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "balanced-forces",
      title: "Balanced forces in steady flight",
      body: [
        "When an airplane flies straight and level at a constant airspeed, it is in **steady, unaccelerated flight**. Its speed and direction are not changing.",
        "In this condition the opposing forces are in balance: **lift equals weight** and **thrust equals drag**. Balanced doesn't mean the forces are small or switched off. All four are still acting; they simply cancel each other out.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Cruise control",
          text: "Think of a car on cruise control on a flat highway. The engine is still working, but its push exactly matches air resistance and road friction, so the speed stays the same. The airplane in steady cruise is doing the same thing.",
        },
        {
          kind: "simplified",
          text: "\"Lift equals weight and thrust equals drag\" is a simplified statement. In a real airplane the forces don't line up perfectly, but the idea of balance still holds.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff2-tf-thrust-exceeds-drag",
        format: "true-false",
        conceptIds: ["forces-in-equilibrium"],
        prompt:
          "In straight-and-level flight at a constant airspeed, thrust must be greater than drag to keep the airplane moving forward.",
        answer: false,
        explanation:
          "False. Moving at a steady speed only needs thrust to equal drag. If thrust were greater than drag, the airplane would be speeding up.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "unbalanced-forces",
      title: "When the forces don't balance",
      body: [
        "When opposing forces are unequal, the airplane **accelerates**: its speed, its direction or both start to change. If thrust is greater than drag, the airplane speeds up. If drag is greater than thrust, it slows down.",
        "If lift is greater than weight, the flight path curves upward. If lift is less than weight, it curves downward. At normal cruising speeds drag grows as the airplane speeds up, so extra thrust leads to a new balance at a higher speed.",
      ],
      visual: {
        name: "four-forces",
        props: { state: "accelerating", highlight: "thrust" },
        alt: "Airplane in level flight with the highlighted thrust arrow longer than the drag arrow, showing that it is speeding up.",
      },
      callouts: [
        {
          kind: "simplified",
          title: "What about climbs?",
          text: "A steady climb at a constant airspeed is also unaccelerated, so its forces are balanced too, just in a more complex way. Part of the weight acts backward along the climbing flight path, so the engine must supply extra thrust to hold the airspeed.",
        },
      ],
    },
    {
      type: "interactive",
      id: "forces-explorer",
      title: "Explore the four forces",
      widget: "four-forces",
      body: [
        "Select **Lift**, **Weight**, **Thrust** or **Drag** to see which way each force acts and a short explanation of where it comes from.",
        "Next, move the **Power** slider from idle to full, then move the **Angle of attack** slider from low to high. After each change, check the readout: is the airplane accelerating, steady or decelerating, and is it climbing, level or descending? See if you can find a setting that gives steady, level flight.",
        "This is a simplified conceptual model, not a flight simulator. A real airplane responds in more complex ways, but the cause and effect is the same.",
      ],
    },
    {
      type: "question",
      question: {
        id: "ff2-read-decelerating",
        format: "image-choice",
        conceptIds: ["force-imbalance"],
        prompt: "This diagram shows the forces on an airplane in level flight. Based on the arrows, what is happening to its airspeed?",
        visual: {
          name: "four-forces",
          props: { state: "decelerating" },
          alt: "Airplane in level flight with equal lift and weight arrows and a drag arrow that is longer than the thrust arrow.",
        },
        options: [
          { id: "decreasing", text: "It is decreasing, because drag is greater than thrust" },
          {
            id: "increasing",
            text: "It is increasing, because thrust is greater than drag",
            feedback: "Look again at the horizontal arrows. In this diagram the drag arrow is the longer one.",
          },
          {
            id: "constant-four",
            text: "It is staying constant, because all four forces are acting",
            feedback: "All four forces act in every flight condition. What matters is whether the opposing pairs are balanced.",
          },
          {
            id: "constant-lift",
            text: "It is staying constant, because lift equals weight",
            feedback: "Lift and weight being equal keeps the airplane level. Airspeed depends on the balance of thrust and drag.",
          },
        ],
        answer: "decreasing",
        explanation:
          "With drag greater than thrust, the horizontal forces are unbalanced and the airplane slows down. Lift still equals weight, so it stays level for now.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "ff2-add-power-scenario",
        format: "scenario",
        conceptIds: ["force-imbalance", "forces-in-equilibrium"],
        scenario:
          "Jordan is cruising straight and level at a steady 95 kt during a lesson. His instructor asks him to add power while holding altitude. Jordan pushes the throttle forward and gently lowers the nose as needed to stay level.",
        prompt: "What happens to the airspeed, and why?",
        options: [
          {
            id: "new-balance",
            text: "It increases until drag grows to match the extra thrust, then settles at a new, higher speed",
          },
          {
            id: "stays-same",
            text: "It stays at 95 kt, because lift still equals weight",
            feedback: "Lift and weight control the vertical balance. Speed depends on thrust versus drag, and Jordan just added thrust.",
          },
          {
            id: "slows",
            text: "It decreases, because more thrust also creates more drag",
            feedback: "Drag grows with airspeed, not with throttle position. The extra thrust speeds the airplane up first, and drag catches up afterward.",
          },
          {
            id: "forever",
            text: "It keeps increasing for as long as the extra power stays in",
            feedback: "As speed builds, drag rises. Once drag equals the new thrust, the forces balance again and the airspeed stops changing.",
          },
        ],
        answer: "new-balance",
        explanation:
          "Adding power makes thrust greater than drag, so the airplane accelerates. Because drag grows with airspeed, the forces soon balance again at a higher steady airspeed.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "ff2-p-opposes-lift",
      format: "multiple-choice",
      conceptIds: ["four-forces-overview"],
      prompt: "Which force directly opposes lift?",
      options: [
        { id: "weight", text: "Weight" },
        { id: "drag", text: "Drag", feedback: "Drag opposes thrust. The two act along the flight path in opposite directions." },
        { id: "thrust", text: "Thrust", feedback: "Thrust opposes drag, not lift." },
        {
          id: "none",
          text: "Nothing; lift has no opposing force",
          feedback: "Every force of flight has a partner. Lift works against weight.",
        },
      ],
      answer: "weight",
      explanation: "Lift and weight are an opposing pair: lift holds the airplane up while weight pulls it down.",
      difficulty: 1,
    },
    {
      id: "ff2-p-lift-direction",
      format: "multiple-choice",
      conceptIds: ["force-directions"],
      prompt: "Which statement best describes the direction of lift?",
      options: [
        { id: "perpendicular", text: "Perpendicular to the relative wind" },
        {
          id: "always-up",
          text: "Always straight up toward the sky",
          feedback: "Lift points straight up only in wings-level flight. In a bank, it tilts with the wings.",
        },
        {
          id: "parallel",
          text: "Parallel to the relative wind",
          feedback: "Drag acts parallel to the relative wind. Lift acts at a right angle to it.",
        },
        {
          id: "earth-center",
          text: "Toward the center of the earth",
          feedback: "That is the direction of weight, the force lift works against.",
        },
      ],
      answer: "perpendicular",
      explanation:
        "Lift acts at a right angle to the relative wind. In straight-and-level flight that is straight up, but it tilts whenever the airplane banks.",
      difficulty: 2,
    },
    {
      id: "ff2-p-weight-in-climb",
      format: "true-false",
      conceptIds: ["force-directions"],
      prompt: "When an airplane climbs, its weight tilts back so that it points toward the tail.",
      answer: false,
      explanation:
        "False. Weight is gravity, so it always points toward the center of the earth, no matter how the airplane is pitched or banked.",
      difficulty: 2,
    },
    {
      id: "ff2-p-unaccelerated-meaning",
      format: "multiple-choice",
      conceptIds: ["forces-in-equilibrium"],
      prompt: "What does \"unaccelerated flight\" mean?",
      options: [
        { id: "constant", text: "The airplane's speed and direction are not changing" },
        {
          id: "no-forces",
          text: "No forces are acting on the airplane",
          feedback: "All four forces are still acting. In unaccelerated flight they are balanced, not absent.",
        },
        {
          id: "idle",
          text: "The engine is at idle power",
          feedback: "Unaccelerated flight is about steady speed and direction, which usually takes a cruise power setting, not idle.",
        },
        {
          id: "stopped",
          text: "The airplane is not moving",
          feedback: "An airplane in unaccelerated flight is moving, just at a steady speed in a steady direction.",
        },
      ],
      answer: "constant",
      explanation:
        "Acceleration means a change in speed or direction. Unaccelerated flight is steady flight, where the opposing forces balance each other.",
      difficulty: 2,
    },
    {
      id: "ff2-p-steady-climb",
      format: "true-false",
      conceptIds: ["forces-in-equilibrium"],
      prompt: "A steady climb at a constant airspeed is a form of unaccelerated flight.",
      answer: true,
      explanation:
        "True. In a steady climb, neither speed nor direction is changing, so the forces are balanced. The balance is just more complex than in level flight, because part of the weight acts backward along the flight path.",
      difficulty: 3,
    },
    {
      id: "ff2-p-imbalance-match",
      format: "match",
      conceptIds: ["force-imbalance"],
      prompt: "Match each unbalanced force with its result.",
      pairs: [
        { id: "more-thrust", term: "Thrust greater than drag", definition: "The airplane speeds up" },
        { id: "more-drag", term: "Drag greater than thrust", definition: "The airplane slows down" },
        { id: "more-lift", term: "Lift greater than weight", definition: "The flight path curves upward" },
        { id: "less-lift", term: "Lift less than weight", definition: "The flight path curves downward" },
      ],
      explanation:
        "Whenever an opposing pair is unbalanced, the airplane accelerates in the direction of the larger force: faster, slower, upward or downward.",
      difficulty: 2,
    },
  ],
};

export default lesson;
