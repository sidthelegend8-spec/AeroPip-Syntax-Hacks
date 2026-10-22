import { PHAK } from "../../references";

const lesson = {
  id: "how-airplanes-fly",
  subjectId: "flight-fundamentals",
  order: 1,
  title: "How Airplanes Fly",
  summary: "Meet the parts of an airplane and see how a wing turns moving air into lift.",
  objective:
    "Name the five major parts of an airplane and explain, in simple terms, how a wing moving through the air produces lift.",
  estimatedMinutes: 6,
  concepts: [
    {
      id: "airplane-components",
      label: "Major airplane components",
      description: "Fuselage, wings, empennage, landing gear and powerplant, and what each one does.",
    },
    {
      id: "airfoil-shape",
      label: "Airfoil shape",
      description: "The parts of a wing cross-section: leading edge, trailing edge, chord line and camber.",
    },
    {
      id: "relative-wind",
      label: "Relative wind",
      description: "The airflow the wing meets, which is parallel to and opposite the flight path.",
    },
    {
      id: "angle-of-attack",
      label: "Angle of attack",
      description: "The angle between the wing's chord line and the relative wind.",
    },
    {
      id: "how-wings-make-lift",
      label: "How a wing produces lift",
      description: "A wing deflects air downward and creates a pressure difference, producing an upward force.",
    },
  ],
  references: [
    { ...PHAK, section: "Chapter 3: Aircraft Construction" },
    { ...PHAK, section: "Chapter 4: Principles of Flight" },
    { ...PHAK, section: "Chapter 5: Aerodynamics of Flight" },
  ],
  steps: [
    {
      type: "concept",
      id: "meet-the-airplane",
      title: "Meet the airplane",
      body: [
        "Most small airplanes are built from the same five major parts: the **fuselage**, the **wings**, the **empennage**, the **landing gear** and the **powerplant**.",
        "The fuselage is the body that carries the crew, passengers and cargo. The wings produce lift. The empennage is the tail group, made of the vertical and horizontal stabilizers and the control surfaces attached to them. The landing gear supports the airplane on the ground, and the powerplant (the engine and propeller) produces thrust.",
      ],
      visual: {
        name: "aircraft-side",
        props: { showLabels: true },
        alt: "Side view of a high-wing training airplane with the propeller, fuselage, wing, landing gear and tail labeled.",
      },
    },
    {
      type: "question",
      question: {
        id: "haf-identify-fuselage",
        format: "identify",
        conceptIds: ["airplane-components"],
        prompt: "Select the part of the airplane that carries the pilot, passengers and cargo.",
        visual: {
          name: "aircraft-side",
          props: {},
          alt: "Side view of a training airplane with lettered markers on its major parts.",
        },
        answer: "fuselage",
        explanation:
          "The fuselage is the main body of the airplane. It holds the cockpit and cabin, and the wings, tail and landing gear attach to it.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "wing-is-an-airfoil",
      title: "A wing is an airfoil",
      body: [
        "Slice a wing from front to back and you see its cross-section, called an **airfoil**. An airfoil is shaped to produce a useful aerodynamic force as air flows around it.",
        "The rounded front is the **leading edge** and the thin back is the **trailing edge**. A straight line joining them is the **chord line**. The curve of the upper and lower surfaces is called **camber**; most training airplane wings are more curved on top than underneath.",
      ],
      visual: {
        name: "airfoil",
        props: { angleOfAttack: 0, showLabels: true },
        alt: "Airfoil cross-section with the leading edge, trailing edge, chord line and upper camber labeled.",
      },
    },
    {
      type: "question",
      question: {
        id: "haf-match-airfoil",
        format: "match",
        conceptIds: ["airfoil-shape"],
        prompt: "Match each airfoil term with its description.",
        pairs: [
          { id: "leading", term: "Leading edge", definition: "The rounded front of the airfoil that meets the airflow first" },
          { id: "trailing", term: "Trailing edge", definition: "The thin rear edge where airflow leaves the wing" },
          { id: "chord", term: "Chord line", definition: "A straight line from the leading edge to the trailing edge" },
          { id: "camber", term: "Camber", definition: "The curvature of the airfoil's surfaces" },
        ],
        explanation:
          "These four terms describe the shape of every airfoil. You will use the chord line again in a moment, because angle of attack is measured from it.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "relative-wind-and-aoa",
      title: "Relative wind and angle of attack",
      body: [
        "The wing doesn't care which way the wind blows across the ground. It responds to the airflow it meets as it moves, called the **relative wind**. Relative wind is parallel to the flight path and flows in the opposite direction.",
        "The **angle of attack** is the angle between the chord line and the relative wind. Raising the nose in level flight increases the angle of attack; lowering it decreases the angle of attack.",
      ],
      visual: {
        name: "airfoil",
        props: { angleOfAttack: 8, showFlow: true, highlight: "relative-wind" },
        alt: "Airfoil tilted about 8 degrees to oncoming relative wind, with the angle between chord line and relative wind marked.",
      },
      callouts: [
        {
          kind: "note",
          title: "Not the same as pitch",
          text: "Angle of attack is measured against the relative wind, not the horizon. An airplane can have its nose level with the horizon and still have a high angle of attack if it is descending.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "haf-aoa-definition",
        format: "multiple-choice",
        conceptIds: ["angle-of-attack"],
        prompt: "Angle of attack is the angle between which two things?",
        options: [
          { id: "chord-rw", text: "The chord line and the relative wind" },
          {
            id: "chord-horizon",
            text: "The chord line and the horizon",
            feedback: "The horizon is used for pitch attitude. Angle of attack is measured against the airflow.",
          },
          {
            id: "axis-horizon",
            text: "The airplane's longitudinal axis and the horizon",
            feedback: "That describes pitch attitude, which can differ from angle of attack.",
          },
          {
            id: "wing-fuselage",
            text: "The wing and the fuselage",
            feedback: "That fixed angle is called the angle of incidence. It is set when the airplane is built.",
          },
        ],
        answer: "chord-rw",
        explanation:
          "Angle of attack compares the wing's chord line with the relative wind. It is the main thing a pilot changes to control how much lift the wing produces at a given speed.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "how-lift-happens",
      title: "How a wing makes lift",
      body: [
        "A wing meeting the air at a small angle of attack turns the airflow **downward**. Newton's third law says every action has an equal and opposite reaction: as the wing pushes air down, the air pushes the wing up.",
        "At the same time, air flowing over the curved upper surface speeds up and its pressure drops, as Bernoulli's principle describes. Higher pressure below the wing and lower pressure above it add up to an upward force. Newton and Bernoulli are two ways of describing the same airflow, not competing explanations.",
      ],
      visual: {
        name: "airfoil",
        props: { angleOfAttack: 5, showFlow: true },
        alt: "Airflow lines bending around an airfoil and leaving the trailing edge angled downward.",
      },
      callouts: [
        {
          kind: "example",
          title: "Try it safely",
          text: "Hold a flat piece of card in front of a desk fan and tilt its front edge up slightly. You can feel it push upward. Tilt it a little more and the push grows. That tilt is angle of attack.",
        },
        {
          kind: "simplified",
          text: "Real lift comes from the whole flow field around the wing. This lesson uses a simplified picture that is accurate enough to build on.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "haf-lift-tf",
        format: "true-false",
        conceptIds: ["how-wings-make-lift"],
        prompt: "A wing produces lift only because of Bernoulli's principle, and Newton's laws play no part.",
        answer: false,
        explanation:
          "False. The wing deflects air downward (Newton's third law) and creates lower pressure above it than below it (Bernoulli's principle). Both describe the same airflow around the wing.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "haf-fan-scenario",
        format: "scenario",
        conceptIds: ["angle-of-attack", "how-wings-make-lift"],
        scenario:
          "Maya holds a flat card in front of a fan. With the card level, she feels almost no push. When she tilts the front edge up a few degrees, the card pushes upward. Tilting it a little more makes the upward push stronger.",
        prompt: "What is Maya changing each time she tilts the card?",
        options: [
          { id: "aoa", text: "The angle of attack" },
          {
            id: "camber",
            text: "The camber",
            feedback: "Camber is the curve built into the shape. Maya's card stays flat; only its angle changes.",
          },
          {
            id: "speed",
            text: "The speed of the airflow",
            feedback: "The fan's speed stays the same. What changes is the angle between the card and the airflow.",
          },
        ],
        answer: "aoa",
        explanation:
          "Tilting the card changes the angle between it and the oncoming air, which is its angle of attack. Within limits, more angle of attack means more lift.",
        difficulty: 2,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "haf-p-empennage",
      format: "multiple-choice",
      conceptIds: ["airplane-components"],
      prompt: "Which major component includes the vertical and horizontal stabilizers?",
      options: [
        { id: "empennage", text: "Empennage" },
        { id: "fuselage", text: "Fuselage", feedback: "The tail attaches to the fuselage, but the tail group itself is the empennage." },
        { id: "powerplant", text: "Powerplant", feedback: "The powerplant is the engine and propeller." },
        { id: "landing-gear", text: "Landing gear", feedback: "The landing gear supports the airplane on the ground." },
      ],
      answer: "empennage",
      explanation: "The empennage is the tail group: the vertical stabilizer, horizontal stabilizer, rudder and elevator.",
      difficulty: 1,
    },
    {
      id: "haf-p-relative-wind",
      format: "true-false",
      conceptIds: ["relative-wind"],
      prompt: "The relative wind always comes from the direction the airplane's nose is pointing.",
      answer: false,
      explanation:
        "False. Relative wind is opposite the flight path. In a climb or descent the flight path and the direction of the nose can differ.",
      difficulty: 2,
    },
    {
      id: "haf-p-leading-edge",
      format: "identify",
      conceptIds: ["airfoil-shape"],
      prompt: "Select the leading edge of this airfoil.",
      visual: {
        name: "airfoil",
        props: { angleOfAttack: 4 },
        alt: "Airfoil cross-section with lettered markers on its parts.",
      },
      answer: "leading-edge",
      explanation: "The leading edge is the rounded front of the airfoil, the first part to meet the airflow.",
      difficulty: 1,
    },
    {
      id: "haf-p-thrust-source",
      format: "multiple-choice",
      conceptIds: ["airplane-components"],
      prompt: "Which component produces thrust on a typical training airplane?",
      options: [
        { id: "powerplant", text: "The powerplant (engine and propeller)" },
        { id: "wings", text: "The wings", feedback: "Wings produce lift, not thrust." },
        { id: "empennage", text: "The empennage", feedback: "The tail provides stability and control, not thrust." },
      ],
      answer: "powerplant",
      explanation: "The engine turns the propeller, and the propeller pulls the airplane forward through the air.",
      difficulty: 1,
    },
    {
      id: "haf-p-downwash",
      format: "multiple-choice",
      conceptIds: ["how-wings-make-lift"],
      prompt: "Behind a wing that is producing lift, which way is the airflow turned?",
      options: [
        { id: "down", text: "Downward" },
        { id: "up", text: "Upward", feedback: "If air were pushed up, the reaction on the wing would be downward." },
        { id: "unchanged", text: "It is not turned at all", feedback: "A lifting wing always changes the direction of the airflow." },
      ],
      answer: "down",
      explanation: "A lifting wing deflects air downward. The equal and opposite reaction pushes the wing upward.",
      difficulty: 2,
    },
  ],
};

export default lesson;
