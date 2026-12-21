import { PHAK } from "../../references";

const lesson = {
  id: "fundamentals-review",
  subjectId: "flight-fundamentals",
  order: 8,
  title: "Fundamentals Review",
  summary: "Put all of Flight Fundamentals together, from lift and drag to flight controls and instruments.",
  objective:
    "Review and apply the ideas from every Flight Fundamentals lesson: lift and the four forces, drag and stalls, weight and load factor, the flight controls, coordinated turns and the basic flight instruments.",
  estimatedMinutes: 12,
  isReview: true,
  concepts: [],
  references: [
    { ...PHAK, section: "Chapter 4: Principles of Flight" },
    { ...PHAK, section: "Chapter 5: Aerodynamics of Flight" },
    { ...PHAK, section: "Chapter 6: Flight Controls" },
    { ...PHAK, section: "Chapter 8: Flight Instruments" },
  ],
  steps: [
    {
      type: "concept",
      id: "how-this-review-works",
      title: "How this review works",
      body: [
        "This review brings together everything in Flight Fundamentals: how wings make lift, the four forces, drag and stalls, weight and load factor, the flight controls, coordinated turns and the flight instruments.",
        "The questions start easy and get harder as you go, with two short recaps along the way. Read every explanation, even when you get a question right. Any question you miss will come back for another try.",
      ],
      callouts: [
        {
          kind: "note",
          text: "These are original practice questions written for PilotPip. They are not real FAA test questions, but they cover topics you will meet again when you study for the Private Pilot knowledge test.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff8-identify-chord-line",
        format: "identify",
        conceptIds: ["airfoil-shape", "angle-of-attack"],
        prompt: "Select the line on the wing itself that is used to measure angle of attack.",
        visual: {
          name: "airfoil",
          props: { angleOfAttack: 6 },
          alt: "Airfoil cross-section at a small angle of attack with numbered markers on its parts.",
        },
        answer: "chord-line",
        explanation:
          "Angle of attack is the angle between the chord line, which runs straight from the leading edge to the trailing edge, and the relative wind.",
        difficulty: 1,
      },
    },
    {
      type: "question",
      question: {
        id: "ff8-flaps-slow-down-tf",
        format: "true-false",
        conceptIds: ["secondary-controls", "four-forces-overview", "force-imbalance"],
        prompt: "Extending the flaps adds drag, so if the pilot leaves the power alone, the airplane tends to slow down.",
        answer: true,
        explanation:
          "True. The extra drag from the flaps makes drag greater than thrust, so the airplane decelerates unless the pilot adds power or lowers the nose.",
        difficulty: 1,
      },
    },
    {
      type: "question",
      question: {
        id: "ff8-match-mixed-terms",
        format: "match",
        conceptIds: [
          "force-directions",
          "relative-wind",
          "propeller-thrust",
          "forces-in-equilibrium",
          "critical-aoa-stall",
          "induced-drag",
          "load-factor",
        ],
        prompt: "Match each term with its description.",
        pairs: [
          { id: "lift", term: "Lift", definition: "Acts perpendicular to the relative wind" },
          { id: "thrust", term: "Thrust", definition: "Forward force from the propeller; equals drag in steady, level flight" },
          { id: "critical-aoa", term: "Critical angle of attack", definition: "The angle of attack beyond which the wing stalls" },
          { id: "induced", term: "Induced drag", definition: "Drag created as a by-product of lift, greatest at low airspeed" },
          { id: "load-factor", term: "Load factor", definition: "The load the wings carry divided by the airplane's weight" },
        ],
        explanation:
          "Lift acts at right angles to the relative wind, and thrust balances drag in steady flight. Past the critical angle of attack the wing stalls, induced drag is the price of making lift, and load factor compares the wings' load with the airplane's weight.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "recap-lift-drag-load",
      title: "Recap: lift, drag and load",
      body: [
        "Lift depends on **angle of attack**, **airspeed**, **air density** and **wing area**. A wing stalls whenever it goes past its **critical angle of attack**, at any airspeed and in any attitude.",
        "**Parasite drag** grows as airspeed increases, and **induced drag** grows as airspeed decreases. Total drag is lowest where the two are equal, at **L/D max**, the best ratio of lift to drag.",
        "Banking in a level turn raises the **load factor**: it reaches 2 G at 60° of bank. A higher load factor means a higher stall speed.",
      ],
      visual: {
        name: "bank-diagram",
        props: { bank: 60, showComponents: true },
        alt: "Rear view of the airplane in a 60 degree bank, with total lift split into vertical and horizontal components.",
      },
    },
    {
      type: "question",
      question: {
        id: "ff8-identify-total-drag",
        format: "identify",
        conceptIds: ["total-drag-ld", "parasite-drag", "induced-drag"],
        prompt: "Select the curve that shows parasite drag and induced drag added together.",
        visual: {
          name: "drag-curve",
          props: {},
          alt: "Graph of parasite, induced and total drag plotted against airspeed.",
        },
        answer: "total",
        explanation:
          "Total drag is parasite drag plus induced drag. Its lowest point, where the two parts are equal, marks L/D max.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "ff8-accelerated-stall",
        format: "multiple-choice",
        conceptIds: ["critical-aoa-stall", "load-factor"],
        prompt:
          "Partway through a steep turn, a pilot pulls back hard. The airplane shudders and stalls, even though the airspeed indicator shows well above the normal stall speed. What happened?",
        options: [
          { id: "past-critical", text: "The wing went past its critical angle of attack, which can happen at any airspeed" },
          {
            id: "below-green",
            text: "The airspeed must have dropped below the green arc",
            feedback: "The green arc's stall speed is for wings-level flight at 1 G. Pulling hard in a steep turn raises the load factor and the stall speed.",
          },
          {
            id: "engine",
            text: "The engine must have lost power",
            feedback: "A stall is about the wing's angle of attack, not engine power.",
          },
          {
            id: "impossible",
            text: "It cannot be a stall, because stalls only happen at low airspeed",
            feedback: "A wing can stall at any airspeed or attitude once it passes the critical angle of attack.",
          },
        ],
        answer: "past-critical",
        explanation:
          "Pulling hard raised the angle of attack past critical. In a steep turn the load factor is high, so this can happen well above the wings-level stall speed.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "ff8-order-pitch-chain",
        format: "order",
        conceptIds: ["elevator", "three-axes", "pitch-control", "angle-of-attack"],
        prompt: "Starting from level flight with the power left alone, put these events in order.",
        items: [
          { id: "elevator-up", text: "The pilot pulls back and the elevator's trailing edge moves up" },
          { id: "tail-down", text: "The tail is pushed down and the nose pitches up about the lateral axis" },
          { id: "aoa-up", text: "The wing meets the relative wind at a higher angle of attack" },
          { id: "slows", text: "With the power unchanged, the airplane begins to climb and slow down" },
        ],
        explanation:
          "Back pressure raises the elevator, the tail goes down and the nose comes up. That raises the angle of attack, and without more power the airplane trades airspeed for height.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "recap-controls-instruments",
      title: "Recap: controls and instruments",
      body: [
        "The **ailerons** roll the airplane about the longitudinal axis, the **elevator** pitches it about the lateral axis, and the **rudder** yaws it about the vertical axis. All three axes pass through the CG.",
        "A bank tilts the lift, and its horizontal component turns the airplane. **Adverse yaw** pulls the nose away from the turn, so you add rudder in the same direction as the aileron and **step on the ball** to stay coordinated.",
        "The airspeed indicator uses pitot and static pressure; the altimeter and VSI use static pressure only. The attitude indicator, heading indicator and turn coordinator are gyroscopic.",
      ],
      visual: {
        name: "axes",
        props: { showLabels: true },
        alt: "Training airplane with the longitudinal, lateral and vertical axes labeled where they cross at the center of gravity.",
      },
    },
    {
      type: "question",
      question: {
        id: "ff8-slip-after-roll-in",
        format: "image-choice",
        conceptIds: ["adverse-yaw", "coordinated-flight", "rudder", "ailerons"],
        prompt:
          "A pilot rolls into a right turn using mostly aileron, and the turn coordinator shows this. What is happening, and what is the fix?",
        visual: {
          name: "turn-coordinator",
          props: { turnRate: 1, ball: 0.5 },
          alt: "Turn coordinator showing a standard-rate right turn with the ball displaced to the right of center.",
        },
        options: [
          { id: "slip-right-rudder", text: "A slip caused by adverse yaw; add right rudder" },
          {
            id: "skid-left-rudder",
            text: "A skid; add left rudder",
            feedback: "In a skid the ball slides to the outside of the turn, which would be the left side here.",
          },
          {
            id: "coordinated",
            text: "Coordinated flight; no fix needed",
            feedback: "Coordinated flight has the ball centered.",
          },
          {
            id: "slip-left-rudder",
            text: "A slip; add left rudder",
            feedback: "Step on the ball. It is on the right, so press the right pedal; left rudder would make the slip worse.",
          },
        ],
        answer: "slip-right-rudder",
        explanation:
          "With the ball on the inside of a right turn, the airplane is slipping, a typical result of adverse yaw when aileron is used without enough rudder. Right rudder pressure centers the ball.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "ff8-static-blocked-instruments",
        format: "multiple-choice",
        conceptIds: ["pitot-static-system", "instrument-failures", "altimeter"],
        prompt:
          "Insects have built a nest inside the static port, blocking it completely. Which instruments will give wrong information in flight?",
        options: [
          { id: "all-three", text: "The altimeter, the VSI and the airspeed indicator" },
          {
            id: "altimeter-only",
            text: "Only the altimeter",
            feedback: "The VSI also reads static pressure, and the airspeed indicator compares pitot pressure with static pressure.",
          },
          {
            id: "asi-only",
            text: "Only the airspeed indicator",
            feedback: "The airspeed indicator is affected, but so are the altimeter and VSI, which rely on static pressure alone.",
          },
          {
            id: "gyros",
            text: "The attitude indicator and the heading indicator",
            feedback: "Those are gyroscopic instruments and do not use the static port.",
          },
        ],
        answer: "all-three",
        explanation:
          "All three pitot-static instruments rely on static pressure. The altimeter freezes, the VSI stays at zero and the airspeed indicator reads wrong, which is why a careful preflight check of the static ports matters.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "ff8-read-the-panel",
        format: "image-choice",
        conceptIds: ["gyroscopic-instruments", "vertical-speed-indicator", "roll-and-bank"],
        prompt: "What is the airplane doing, based on these six instruments?",
        visual: {
          name: "instrument-panel",
          props: { knots: 100, pitch: 5, bank: 15, feet: 4500, turnRate: 1, ball: 0, heading: 120, fpm: 500 },
          alt: "Six-pack showing 100 knots, the nose up with about 15 degrees of right bank, 4,500 feet, a standard-rate right turn with the ball centered, a heading of 120 degrees and a 500 foot per minute climb.",
        },
        options: [
          { id: "climb-right", text: "A coordinated climbing turn to the right" },
          {
            id: "descend-right",
            text: "A coordinated descending turn to the right",
            feedback: "The VSI shows 500 fpm on the climb side of zero.",
          },
          {
            id: "climb-left",
            text: "A coordinated climbing turn to the left",
            feedback: "The attitude indicator and turn coordinator both show a right bank and a right turn.",
          },
          {
            id: "level-skid",
            text: "A level turn to the right with a skid",
            feedback: "The VSI shows a climb, and the ball is centered, so the turn is coordinated.",
          },
        ],
        answer: "climb-right",
        explanation:
          "The attitude indicator shows nose up and right bank, the turn coordinator shows a right turn with the ball centered, and the VSI shows a 500 fpm climb. Together they describe a coordinated climbing right turn.",
        difficulty: 3,
      },
    },
    {
      type: "question",
      question: {
        id: "ff8-stall-speed-in-bank",
        format: "numeric",
        conceptIds: ["load-factor", "critical-aoa-stall", "lift-factors", "airspeed-indicator"],
        prompt:
          "The example trainer's green arc starts at 48 kt, its power-off stall speed with the flaps up and the wings level. Estimate its stall speed in a level 60° bank turn. Round to the nearest knot.",
        given: [
          { label: "Wings-level stall speed", value: "48 kt" },
          { label: "Load factor in a level 60° bank", value: "2 G" },
          { label: "Stall speed multiplier", value: "√(load factor) = √2 ≈ 1.41" },
        ],
        answer: 68,
        tolerance: 2,
        unit: "kt",
        explanation:
          "Lift grows with the square of airspeed, so making twice the lift at the critical angle of attack takes √2 times the speed: 48 × 1.41 ≈ 68 kt. The wing still stalls at the same angle of attack, but in a steep turn it reaches that angle at a higher airspeed.",
        difficulty: 3,
      },
    },
    {
      type: "question",
      question: {
        id: "ff8-overweight-aft-cg",
        format: "scenario",
        conceptIds: ["weight-and-cg", "weight-changes"],
        scenario:
          "Lena plans a flight with three friends, their bags and full fuel. Her weight and balance calculation shows the airplane would be 60 lb over its maximum takeoff weight, with the CG behind the aft limit.",
        prompt: "What should Lena do?",
        options: [
          {
            id: "reduce-load",
            text: "Remove weight, such as rear baggage, and recalculate until both weight and CG are within limits",
          },
          {
            id: "fly-anyway",
            text: "Fly anyway, because 60 lb is less than the weight of one passenger",
            feedback: "The limits are not suggestions. Even a small overload raises stall speed, lengthens the takeoff and eats into the airplane's structural margin.",
          },
          {
            id: "move-aft",
            text: "Move the bags farther back to balance the extra weight",
            feedback: "Moving weight aft pushes an already aft CG even farther back, making the airplane less stable and harder to recover from a stall.",
          },
          {
            id: "long-runway",
            text: "Fly anyway, but use the longest runway available",
            feedback: "A longer runway does not fix weaker climb performance, reduced structural margins or the stability problems of an aft CG.",
          },
        ],
        answer: "reduce-load",
        explanation:
          "An airplane must be within both its weight limit and its CG limits for every flight. Removing rear baggage reduces weight and moves the CG forward, so Lena should lighten the load and recalculate before flying.",
        difficulty: 3,
      },
    },
    {
      type: "question",
      question: {
        id: "ff8-turbulence-yellow-arc",
        format: "scenario",
        conceptIds: ["airspeed-indicator", "load-factor"],
        scenario:
          "Noah is cruising the example trainer at 140 kt in smooth air when the ride suddenly turns rough, with sharp jolts every few seconds. On this airplane the yellow arc runs from 129 to 163 kt.",
        prompt: "What should Noah do?",
        options: [
          {
            id: "slow-down",
            text: "Reduce power and slow below the yellow arc, to the handbook's recommended speed for rough air",
          },
          {
            id: "hold-speed",
            text: "Hold 140 kt, because it is still below the red line",
            feedback: "The yellow arc is for smooth air only. Sharp gusts at high speed can raise the load factor enough to overstress the airplane.",
          },
          {
            id: "speed-up",
            text: "Add power to get through the bumps faster",
            feedback: "More speed makes each gust hit harder, raising the load factor even more.",
          },
          {
            id: "pull-up",
            text: "Pull up steeply to climb above the bumps",
            feedback: "A sharp pull-up adds load factor on top of the gusts, the opposite of what Noah needs.",
          },
        ],
        answer: "slow-down",
        explanation:
          "The yellow arc is a smooth-air-only range, and gusts at high speed put extra load on the wings. Slowing below it, to the rough-air speed in the handbook, which is usually well inside the green arc, keeps the airplane within its structural limits.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [],
};

export default lesson;
