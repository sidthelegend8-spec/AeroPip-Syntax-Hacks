import { AFH, PHAK } from "../../references";

const lesson = {
  id: "thrust-and-weight",
  subjectId: "flight-fundamentals",
  order: 4,
  title: "Thrust and Weight",
  summary: "See how a propeller makes thrust, why the center of gravity matters, and how fuel burn and turns change the load on the wings.",
  objective:
    "Explain how a propeller produces thrust, describe weight and the center of gravity, work out fuel weight and load factor in simple cases, and explain why stall speed rises in a turn.",
  estimatedMinutes: 8,
  concepts: [
    {
      id: "propeller-thrust",
      label: "How a propeller makes thrust",
      description: "A propeller is a rotating airfoil, twisted along its blades, that pulls the airplane forward.",
    },
    {
      id: "weight-and-cg",
      label: "Weight and center of gravity",
      description:
        "Weight acts straight down through the center of gravity, and where the CG sits affects stability and control.",
    },
    {
      id: "load-factor",
      label: "Load factor in turns",
      description: "In a level turn the wings must make extra lift; load factor is lift divided by weight, measured in G.",
    },
    {
      id: "weight-changes",
      label: "How weight changes in flight",
      description: "The airplane gets lighter as it burns fuel, and aviation gasoline weighs about 6 lb per gallon.",
    },
  ],
  references: [
    { ...PHAK, section: "Chapter 5: Aerodynamics of Flight" },
    { ...PHAK, section: "Chapter 7: Aircraft Systems" },
    { ...PHAK, section: "Chapter 10: Weight and Balance" },
    { ...AFH, section: "Chapter 5: Maintaining Aircraft Control: Upset Prevention and Recovery Training" },
  ],
  steps: [
    {
      type: "concept",
      id: "propeller-is-a-wing",
      title: "A propeller is a spinning wing",
      body: [
        "The engine turns the **propeller**, and the propeller produces **thrust**. Each blade is an **airfoil**, just like a wing, with a leading edge, a trailing edge and camber. As it spins, it makes an aerodynamic force that points forward instead of up.",
        "The spinning blades push a large mass of air backward. By Newton's third law, the air pushes the propeller, and the airplane with it, forward. You can also describe it as a pressure difference between the front and back of each blade, just as with a wing.",
        "Every part of a blade turns at the same rpm, but the tip travels a much bigger circle, so it moves through the air far faster than the part near the hub. The blade is **twisted**, steep near the hub and flatter near the tip, so each section meets the air at an efficient angle of attack.",
      ],
      visual: {
        name: "aircraft-side",
        props: { highlight: "powerplant" },
        alt: "Side view of a training airplane with the engine and propeller at the nose highlighted.",
      },
      callouts: [
        {
          kind: "example",
          title: "Spot the twist",
          text: "Next time you see a parked airplane, look along a propeller blade from its tip toward the center, without touching it. You can see the twist: the blade is angled steeply near the hub and is much flatter near the tip.",
        },
        {
          kind: "safety",
          text: "Always treat a propeller as if the engine could start at any moment. Never touch a propeller or stand in its path, even when the engine is off.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff4-prop-twist",
        format: "multiple-choice",
        conceptIds: ["propeller-thrust"],
        prompt: "Why is a propeller blade twisted along its length?",
        options: [
          {
            id: "speeds",
            text: "Each section moves at a different speed, and the twist keeps each one at an efficient angle of attack",
          },
          {
            id: "strength",
            text: "To make the blade stronger",
            feedback: "A blade's strength comes from its material and thickness. The twist is there for aerodynamic reasons.",
          },
          {
            id: "push-forward",
            text: "So the blade can push air forward, ahead of the airplane",
            feedback: "A propeller pushes air backward. The reaction to that pushes the airplane forward.",
          },
          {
            id: "noise",
            text: "Mainly to make the propeller quieter",
            feedback: "Blade shape can affect noise, but the twist is mainly about matching each section's angle to its speed.",
          },
        ],
        answer: "speeds",
        explanation:
          "The tip travels a much larger circle than the section near the hub, so it moves faster through the air. A steeper angle near the hub and a flatter angle near the tip let every part of the blade work efficiently.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "weight-and-center-of-gravity",
      title: "Weight and the center of gravity",
      body: [
        "**Weight** is the force of gravity pulling the airplane toward the center of the earth. It includes the airplane itself plus everything aboard: people, baggage and fuel.",
        "Weight acts through the **center of gravity (CG)**, the point where the airplane would balance if you could hang it from a single point. Where the CG sits affects how stable the airplane is and how easily the pilot can control it.",
        "If the CG is too far forward, the airplane is nose-heavy and the pilot may struggle to raise the nose, for example when landing. If it is too far aft, the airplane becomes less stable and harder to recover from a stall. You'll study this in detail in weight and balance.",
      ],
      visual: {
        name: "four-forces",
        props: { state: "level", highlight: "weight" },
        alt: "Airplane in level flight with the weight arrow highlighted, pointing straight down from the center of gravity.",
      },
      callouts: [
        {
          kind: "example",
          title: "Like a seesaw",
          text: "An airplane balances a bit like a seesaw. Moving a heavy bag from the front seat to the rear baggage area shifts the CG aft, just as sliding a friend toward one end of a seesaw tips the balance that way.",
        },
        {
          kind: "safety",
          text: "Every airplane has approved weight and CG limits in its Pilot's Operating Handbook. Never fly an airplane that is loaded outside those limits.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff4-cg-fixed",
        format: "true-false",
        conceptIds: ["weight-and-cg"],
        prompt: "An airplane's center of gravity stays in exactly the same place no matter how it is loaded.",
        answer: false,
        explanation:
          "False. The CG moves whenever weight is added, removed or moved. Where people sit, where baggage goes and how much fuel is aboard all change where the CG is.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "lighter-as-fuel-burns",
      title: "Getting lighter as fuel burns",
      body: [
        "An airplane's weight doesn't stay fixed during a flight. As the engine burns fuel, the airplane gets **lighter**. For planning, aviation gasoline (avgas) is taken to weigh about **6 lb per gallon**.",
        "A lighter airplane needs less lift to stay level, so it can fly at a lower angle of attack at the same airspeed. It also climbs better and stalls at a slightly lower airspeed. Depending on where the fuel tanks are, burning fuel can shift the CG a little, too.",
      ],
      callouts: [
        {
          kind: "example",
          title: "A two-hour lesson",
          text: "A trainer starts a 2-hour lesson with 40 gal of fuel and burns about 8 gal per hour. It uses 16 gal, so it lands about 16 × 6 = 96 lb lighter than when it took off.",
        },
        {
          kind: "simplified",
          text: "The real weight of a gallon of avgas changes slightly with temperature. The 6 lb per gallon figure is the standard value pilots use for planning.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff4-fuel-burned-weight",
        format: "numeric",
        conceptIds: ["weight-changes"],
        prompt:
          "A trainer takes off with 38 gal of fuel and lands with 14 gal. How many pounds lighter is it when it lands? Enter a whole number.",
        given: [
          { label: "Fuel at takeoff", value: "38 gal" },
          { label: "Fuel at landing", value: "14 gal" },
          { label: "Weight of avgas", value: "6 lb per gal" },
        ],
        answer: 144,
        tolerance: 0,
        unit: "lb",
        explanation: "The airplane burned 38 - 14 = 24 gal. At 6 lb per gallon, that is 24 × 6 = 144 lb.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "turns-and-load-factor",
      title: "Turns and load factor",
      body: [
        "In a bank, lift tilts with the wings. Part of it, the **vertical component**, still holds the airplane up. The other part, the **horizontal component**, pulls the airplane around the turn.",
        "Because only part of the lift is now holding the airplane up, the wings must make **more total lift** to stay level. The pilot does this by adding back pressure to increase the angle of attack. The ratio of lift to weight is called the **load factor**, measured in **G**.",
        "Straight-and-level flight is 1 G. A level turn at 30° of bank is about 1.15 G, and at 60° it is **2 G**. A handy way to estimate it: load factor ≈ 1 ÷ cos(bank angle).",
      ],
      visual: {
        name: "bank-diagram",
        props: { bank: 30, showComponents: true },
        alt: "Rear view of an airplane banked 30 degrees, with total lift split into a vertical component holding it up and a horizontal component turning it.",
      },
      callouts: [
        {
          kind: "example",
          title: "Twice as heavy",
          text: "A 2,000 lb airplane in a level 60° banked turn is at 2 G, so its wings must support 4,000 lb. You feel it too: you're pressed into your seat as if you weighed twice as much, like at the bottom of a roller coaster dip.",
        },
        {
          kind: "simplified",
          text: "The 1 ÷ cos(bank angle) rule applies to a level, coordinated turn. Climbing, descending or pulling harder changes the load factor.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff4-turning-component",
        format: "image-choice",
        conceptIds: ["load-factor"],
        prompt: "This rear view shows an airplane in a level, banked turn. What actually pulls it around the turn?",
        visual: {
          name: "bank-diagram",
          props: { bank: 45, showComponents: true },
          alt: "Rear view of an airplane banked 45 degrees, with its tilted lift split into a vertical component and a horizontal component toward the inside of the turn.",
        },
        options: [
          { id: "horizontal", text: "The horizontal component of lift, toward the inside of the turn" },
          {
            id: "vertical",
            text: "The vertical component of lift, pointing straight up",
            feedback: "The vertical component balances weight and keeps the airplane from descending. It doesn't pull the airplane sideways.",
          },
          {
            id: "weight",
            text: "Weight, pointing straight down",
            feedback: "Weight acts toward the center of the earth in a turn just as in level flight. It doesn't turn the airplane.",
          },
          {
            id: "thrust",
            text: "Thrust from the propeller",
            feedback: "Thrust moves the airplane forward. The turn comes from lift tilted with the wings.",
          },
        ],
        answer: "horizontal",
        explanation:
          "When the wings bank, lift tilts with them. Its horizontal component pulls the airplane toward the inside of the turn, while the vertical component keeps holding it up.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "ff4-lift-in-60-bank",
        format: "numeric",
        conceptIds: ["load-factor"],
        prompt:
          "A 2,300 lb airplane is in a level turn at 60° of bank. How much total lift must its wings produce? Enter a whole number of pounds.",
        given: [
          { label: "Airplane weight", value: "2,300 lb" },
          { label: "Bank angle", value: "60°, level turn" },
          { label: "Load factor at 60° of bank", value: "2 G" },
        ],
        answer: 4600,
        tolerance: 0,
        unit: "lb",
        explanation:
          "Load factor is lift divided by weight, so lift = load factor × weight. At 2 G, the wings must produce 2 × 2,300 = 4,600 lb of lift.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "stall-speed-in-turns",
      title: "Why stall speed rises in a turn",
      body: [
        "A wing stalls when it exceeds its critical angle of attack. In a steep turn, the wing must make extra lift, so at any given airspeed it is already working at a higher angle of attack, closer to critical.",
        "As a result, **stall speed increases with load factor**. An airplane in a steep, level turn stalls at a noticeably higher airspeed than in straight-and-level flight, and the steeper the bank, the bigger the increase.",
      ],
      visual: {
        name: "bank-diagram",
        props: { bank: 60, showComponents: true },
        alt: "Rear view of an airplane in a steep 60 degree bank, where the vertical component of lift is only half of the total lift.",
      },
      callouts: [
        {
          kind: "safety",
          text: "Steep turns at low altitude and low airspeed are a dangerous combination, especially in the traffic pattern. Keep pattern turns shallow and coordinated, and if a turn to final isn't working out, go around instead of tightening it.",
        },
        {
          kind: "simplified",
          text: "The stall speeds published for an airplane are for straight, unaccelerated flight at a stated weight. Steep turns and other maneuvers that raise the load factor also raise the actual stall speed.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff4-overshoot-final",
        format: "scenario",
        conceptIds: ["load-factor"],
        scenario:
          "Sam is a student pilot flying the traffic pattern. A tailwind on the base leg carries the airplane past the runway centerline during the turn to final. Sam is tempted to steepen the bank to about 50° and pull back hard to tighten the turn.",
        prompt: "What is the safest choice?",
        options: [
          {
            id: "go-around",
            text: "Keep a normal, shallow, coordinated bank, and go around if the approach can't be lined up safely",
          },
          {
            id: "steepen",
            text: "Steepen the bank and pull back to tighten the turn",
            feedback: "A steep bank with extra back pressure raises the load factor and the stall speed close to the ground, which is a dangerous combination.",
          },
          {
            id: "skid",
            text: "Keep the bank shallow but push extra rudder to skid the nose toward the runway",
            feedback: "An uncoordinated, skidding turn at low altitude can lead to a stall that develops into a spin. Stay coordinated.",
          },
          {
            id: "slow-down",
            text: "Reduce power and slow down so the turn tightens",
            feedback: "Slowing down brings the airplane closer to its stall speed, which is already higher in a banked turn.",
          },
        ],
        answer: "go-around",
        explanation:
          "Overshooting final is common and a go-around fixes it safely. Steepening, skidding or slowing in a low-altitude turn raises the risk of a stall with little height to recover.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "ff4-p-prop-air-direction",
      format: "multiple-choice",
      conceptIds: ["propeller-thrust"],
      prompt: "A spinning propeller pulls the airplane forward. Which way does it push the air?",
      options: [
        { id: "backward", text: "Backward, toward the tail" },
        {
          id: "forward",
          text: "Forward, ahead of the airplane",
          feedback: "If the propeller pushed air forward, the reaction would push the airplane backward.",
        },
        {
          id: "downward",
          text: "Straight down, like a helicopter",
          feedback: "An airplane's propeller faces forward, so it moves air backward along its axis.",
        },
        {
          id: "none",
          text: "It doesn't move air; the engine pulls the airplane directly",
          feedback: "The engine's power reaches the air only through the propeller, which accelerates air backward.",
        },
      ],
      answer: "backward",
      explanation:
        "The propeller accelerates air backward. By Newton's third law, the air pushes back on the propeller, pulling the airplane forward.",
      difficulty: 1,
    },
    {
      id: "ff4-p-cg-forward",
      format: "multiple-choice",
      conceptIds: ["weight-and-cg"],
      prompt: "What is a likely effect of loading an airplane so its CG is ahead of the forward limit?",
      options: [
        { id: "nose-heavy", text: "It is nose-heavy, and the pilot may have trouble raising the nose to land" },
        {
          id: "unstable",
          text: "It becomes less stable and harder to recover from a stall",
          feedback: "That describes a CG that is too far aft, not too far forward.",
        },
        {
          id: "no-cg",
          text: "Weight stops acting through the CG",
          feedback: "Weight always acts through the CG, wherever the CG happens to be.",
        },
        {
          id: "no-effect",
          text: "Nothing, as long as the total weight is below the maximum",
          feedback: "The CG location matters on its own. An airplane can be under its maximum weight and still be loaded outside its CG limits.",
        },
      ],
      answer: "nose-heavy",
      explanation:
        "With the CG too far forward, the tail must work harder to hold the nose up. The pilot may run out of elevator authority when trying to raise the nose for landing.",
      difficulty: 2,
    },
    {
      id: "ff4-p-lift-after-fuel-burn",
      format: "multiple-choice",
      conceptIds: ["weight-changes"],
      prompt:
        "During a long cruise, a trainer burns 20 gal of avgas. How does the lift needed for level flight change? (Avgas weighs about 6 lb per gallon.)",
      options: [
        { id: "less", text: "It decreases by about 120 lb, because the airplane weighs less" },
        {
          id: "more-engine",
          text: "It increases, because the engine has been working longer",
          feedback: "How long the engine has run doesn't add weight. Burning fuel actually removes weight.",
        },
        {
          id: "same",
          text: "It stays the same, because the airplane's structure hasn't changed",
          feedback: "Fuel is part of the airplane's weight. As it burns, total weight goes down.",
        },
        {
          id: "more-120",
          text: "It increases by about 120 lb, because burned fuel adds drag",
          feedback: "Burned fuel leaves the airplane as exhaust. The airplane gets lighter, so it needs less lift.",
        },
      ],
      answer: "less",
      explanation:
        "In level flight, lift balances weight. Burning 20 gal × 6 lb = 120 lb of fuel makes the airplane about 120 lb lighter, so it needs about 120 lb less lift.",
      difficulty: 2,
    },
    {
      id: "ff4-p-bank-order",
      format: "order",
      conceptIds: ["load-factor"],
      prompt: "Put these from the lowest load factor to the highest.",
      items: [
        { id: "level", text: "Straight-and-level flight (0° of bank)" },
        { id: "bank-30", text: "Level turn at 30° of bank" },
        { id: "bank-45", text: "Level turn at 45° of bank" },
        { id: "bank-60", text: "Level turn at 60° of bank" },
      ],
      explanation:
        "Load factor grows with bank angle in a level turn: about 1 G with wings level, 1.15 G at 30°, 1.41 G at 45° and 2 G at 60°. It rises faster and faster as the bank steepens.",
      difficulty: 2,
    },
    {
      id: "ff4-p-stall-speed-turn",
      format: "true-false",
      conceptIds: ["load-factor"],
      prompt: "An airplane's stall speed is lower in a steep, level turn than in straight-and-level flight.",
      answer: false,
      explanation:
        "False. In a steep turn the wing must make extra lift, so it works at a higher angle of attack. Stall speed rises with load factor.",
      difficulty: 2,
    },
    {
      id: "ff4-p-load-factor-45",
      format: "numeric",
      conceptIds: ["load-factor"],
      prompt: "What is the load factor in a level, coordinated turn at 45° of bank? Round to two decimal places.",
      given: [
        { label: "Bank angle", value: "45°, level turn" },
        { label: "Formula", value: "Load factor ≈ 1 ÷ cos(bank angle)" },
        { label: "cos 45°", value: "0.707" },
      ],
      answer: 1.41,
      tolerance: 0.01,
      unit: "G",
      explanation: "Load factor ≈ 1 ÷ 0.707, which is about 1.41 G. The wings must make about 41% more lift than in level flight.",
      difficulty: 3,
    },
  ],
};

export default lesson;
