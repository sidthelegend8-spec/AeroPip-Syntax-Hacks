import { ACS_PRIVATE, PHAK, WBH } from "../../references";
import { EXAMPLE_NOTICE } from "@/lib/performance/example-airplane";

const ENVELOPE_ALT =
  "The example trainer's CG envelope: weight up the side from 1,500 to 2,500 lb, CG across the bottom from 34 to 47 inches aft of the datum, and the allowed area shaded between the forward limit, the aft limit and the maximum weight.";

const lesson = {
  id: "weight-and-balance-terms",
  subjectId: "performance",
  order: 2,
  title: "The Language of Weight and Balance",
  summary: "Learn the words on every load sheet: datum, arm, moment, empty weight, useful load and CG range.",
  objective:
    "Define datum, arm and moment, tell basic empty weight from useful load, name the maximum weights a flight manual can list, and read the CG range on an envelope graph.",
  estimatedMinutes: 9,
  concepts: [
    {
      id: "datum-arm-moment",
      label: "Datum, arm and moment",
      description:
        "The datum is the reference line all distances are measured from. An arm is an item's distance from the datum in inches, and its moment is its weight times its arm, in pound-inches.",
    },
    {
      id: "empty-weight",
      label: "Basic empty weight",
      description:
        "The weight of the airplane itself with its installed equipment, unusable fuel and full operating fluids, taken from that airplane's own weight and balance record.",
    },
    {
      id: "useful-load",
      label: "Useful load",
      description:
        "The maximum weight minus the basic empty weight: everything you can add, meaning people, baggage and usable fuel.",
    },
    {
      id: "maximum-weight",
      label: "Maximum weights",
      description:
        "The heaviest the airplane may be, set by the manufacturer. A flight manual may list separate maximum ramp, takeoff and landing weights, plus limits for each compartment.",
    },
    {
      id: "cg-range",
      label: "CG range and envelope",
      description:
        "The allowed span of CG positions between the forward and aft limits. An envelope graph shows how that range changes with weight.",
    },
  ],
  references: [
    { ...WBH, section: "Chapter 2: Weight and Balance Theory and Documentation (Weight and Balance Theory; Weight and Balance Documentation)" },
    { ...WBH, section: "Glossary: Arm, Basic empty weight, Datum, Maximum ramp weight, Moment, Useful load" },
    { ...PHAK, section: "Chapter 10: Weight and Balance (Terms and Definitions)" },
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task F: Performance and Limitations" },
  ],
  steps: [
    {
      type: "concept",
      id: "datum-and-arm",
      title: "Datum, arm and moment",
      body: [
        "Every weight and balance problem starts from one reference line, the **datum**. It is an imaginary vertical line chosen by the manufacturer, often the front of the firewall or the tip of the nose. Every distance is measured from it.",
        "An item's **arm** is its distance from the datum, in inches. Items **behind** the datum have **positive** arms. Items **ahead** of it have **negative** arms.",
        "An item's **moment** is its weight multiplied by its arm, written in **pound-inches** (lb-in). Moment measures how strongly the item tries to tip the airplane around the datum: a heavy bag far back has a big moment, and the same bag near the datum has a small one.",
      ],
      callouts: [
        {
          kind: "example",
          title: "The example trainer's stations",
          text: `Datum: the front face of the firewall. Front seats: 37 in. Rear seats: 73 in. Baggage: 95 in. Fuel: 48 in. A 170 lb pilot in the front seat has a moment of 170 × 37 = 6,290 lb-in. ${EXAMPLE_NOTICE}`,
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf2-rear-moment",
        format: "numeric",
        conceptIds: ["datum-arm-moment"],
        prompt: "A 120 lb passenger sits in the example trainer's rear seat, 73 inches aft of the datum. What is the passenger's moment?",
        given: [
          { label: "Weight", value: "120 lb" },
          { label: "Arm", value: "73 in" },
        ],
        answer: 8760,
        tolerance: 1,
        unit: "lb-in",
        explanation: "Moment = weight × arm = 120 lb × 73 in = 8,760 lb-in.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "empty-weight",
      title: "Basic empty weight",
      body: [
        "The **basic empty weight** is the weight of the airplane itself: the airframe, the engine, all permanently installed equipment, **unusable fuel** (the fuel that cannot be drained or burned) and full operating fluids, including full oil in most modern airplanes.",
        "It does **not** include people, baggage or the fuel you can use. Those go on top.",
        "Every airplane has its **own** basic empty weight and empty CG, written in its weight and balance record. Two airplanes of the same model differ, because of different radios, paint and repairs. The record is updated whenever equipment is added or removed, so always use the current one for the airplane you will fly.",
      ],
      callouts: [
        {
          kind: "example",
          text: `The example trainer's basic empty weight is 1,680 lb, with its empty CG at 38.0 in. ${EXAMPLE_NOTICE}`,
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf2-empty-includes",
        format: "true-false",
        conceptIds: ["empty-weight"],
        prompt: "An airplane's basic empty weight includes the fuel you can use in flight.",
        answer: false,
        explanation:
          "Basic empty weight includes only the unusable fuel, the small amount that stays in the tanks and lines. The usable fuel is part of the load you add, along with people and baggage.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "useful-load",
      title: "Useful load",
      body: [
        "The **useful load** is everything you are allowed to add to the empty airplane: **useful load = maximum weight − basic empty weight**. It has to cover the people, the baggage and the usable fuel.",
        "Fuel is heavy. Aviation gasoline weighs about **6 lb per gallon**, so 50 gallons weigh 300 lb, more than most passengers.",
        "In many airplanes you **cannot fill every seat, the baggage area and the fuel tanks** all at once and stay under the maximum weight. With a full cabin, a pilot often carries less fuel, and plans a shorter flight or a fuel stop to match.",
      ],
      callouts: [
        {
          kind: "example",
          title: "The example trainer's useful load",
          text: `2,450 lb maximum − 1,680 lb empty = 770 lb of useful load. Full fuel (50 gal × 6 lb) uses 300 lb of it, which leaves 470 lb for people and bags. Four 170 lb adults weigh 680 lb, so they cannot all go with full fuel. ${EXAMPLE_NOTICE}`,
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf2-useful-load",
        format: "numeric",
        conceptIds: ["useful-load", "empty-weight"],
        prompt: "An airplane's maximum weight is 2,550 lb and its basic empty weight is 1,710 lb. What is its useful load?",
        given: [
          { label: "Maximum weight", value: "2,550 lb" },
          { label: "Basic empty weight", value: "1,710 lb" },
        ],
        answer: 840,
        tolerance: 1,
        unit: "lb",
        explanation: "Useful load = maximum weight − basic empty weight = 2,550 − 1,710 = 840 lb. That 840 lb must cover the people, the baggage and the usable fuel.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "maximum-weights",
      title: "Maximum weights and compartment limits",
      body: [
        "The **maximum weight** is the heaviest the airplane may be. Small trainers often list just one. Larger airplanes may list several: a **maximum ramp weight** for taxiing (it includes the fuel burned during start, taxi and run-up), a **maximum takeoff weight** for the start of the takeoff run, and a **maximum landing weight** for touchdown.",
        "When the maximum landing weight is lower than the maximum takeoff weight, the airplane must burn off fuel before it lands, so the landing weight needs checking too.",
        "Compartments have limits as well. A **baggage area** has a maximum weight, because its floor is built to carry only so much, and a heavy load far aft also moves the CG.",
      ],
      callouts: [
        {
          kind: "example",
          text: `The example trainer has one maximum weight, 2,450 lb, and its baggage area holds at most 120 lb. ${EXAMPLE_NOTICE}`,
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf2-terms-match",
        format: "match",
        conceptIds: ["empty-weight", "useful-load", "maximum-weight"],
        prompt: "Match each weight to what it means.",
        pairs: [
          { id: "empty", term: "Basic empty weight", definition: "The airplane with its equipment, unusable fuel and full fluids" },
          { id: "useful", term: "Useful load", definition: "What you can add: people, baggage and usable fuel" },
          { id: "takeoff", term: "Maximum takeoff weight", definition: "The most the airplane may weigh as the takeoff run starts" },
          { id: "landing", term: "Maximum landing weight", definition: "The most the airplane may weigh at touchdown" },
        ],
        explanation:
          "The empty airplane plus the useful load can never be more than the maximum weight. Where a flight manual lists separate takeoff and landing maximums, both must be met.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "cg-range",
      title: "The CG range and the envelope",
      body: [
        "The **CG range** is the span between the **forward CG limit** and the **aft CG limit**, measured in inches from the datum. The loaded CG must fall inside it.",
        "The range can change with weight. Many airplanes allow a further-forward CG when they are light than when they are heavy. A flight manual shows this as a **CG envelope**: a graph with weight up the side and CG across the bottom. If the point for your weight and CG lands **inside** the shaded shape, the airplane is properly loaded.",
        "Read the example trainer's envelope: the **forward limit** is 35.0 in up to 1,950 lb, then slopes to 40.0 in at 2,450 lb. The **aft limit** is 46.0 in at every weight. The top edge is the **maximum weight**, 2,450 lb.",
      ],
      visual: { name: "cg-envelope", props: {}, alt: ENVELOPE_ALT },
      callouts: [
        {
          kind: "example",
          text: EXAMPLE_NOTICE,
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf2-forward-limit",
        format: "identify",
        conceptIds: ["cg-range"],
        prompt: "Tap the forward CG limit: the line a loading point must not cross on the left side.",
        visual: { name: "cg-envelope", props: { showLabels: false }, alt: ENVELOPE_ALT },
        answer: "forward-limit",
        explanation:
          "The CG grows from left to right, so the forward limit is the left edge of the envelope. On the example trainer it runs straight up at 35.0 in, then slopes to 40.0 in at the maximum weight.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "pf2-full-cabin",
        format: "scenario",
        conceptIds: ["useful-load", "maximum-weight"],
        scenario: `You plan to fly the example trainer with three friends. The four of you weigh 680 lb together, with no bags. The useful load is 770 lb, and full fuel weighs 300 lb. ${EXAMPLE_NOTICE}`,
        prompt: "What should you do?",
        options: [
          { id: "less-fuel", text: "Carry less fuel, at most 90 lb (15 gal), and plan a short flight or a fuel stop" },
          {
            id: "full-fuel",
            text: "Fill the tanks anyway, because a little over the maximum weight is fine for a short flight",
            feedback: "The maximum weight is an operating limitation, not a guideline. Over it, the airplane takes off longer, climbs worse and is stressed beyond its design.",
          },
          {
            id: "bags",
            text: "Fill the tanks and leave the bags out, since there are no bags anyway",
            feedback: "There were no bags to begin with, so this changes nothing. 680 + 300 = 980 lb, far over the 770 lb useful load.",
          },
        ],
        answer: "less-fuel",
        explanation:
          "People and fuel together must fit inside the 770 lb useful load. 770 − 680 = 90 lb is left for fuel, which at 6 lb per gallon is 15 gal. That allows only a short flight with a proper reserve, or a plan with a fuel stop. Taking fewer people is the other choice.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "pf2-p-arm-sign",
      format: "multiple-choice",
      conceptIds: ["datum-arm-moment"],
      prompt: "An airplane's datum is at its wing's leading edge. A battery sits 20 inches ahead of the datum. What is its arm?",
      options: [
        { id: "minus-20", text: "−20 in" },
        {
          id: "plus-20",
          text: "+20 in",
          feedback: "Positive arms are for items behind the datum. This battery is ahead of it.",
        },
        {
          id: "zero",
          text: "0 in, because only items behind the datum count",
          feedback: "Items ahead of the datum count too. They simply have negative arms.",
        },
      ],
      answer: "minus-20",
      explanation:
        "Arms are measured from the datum: positive behind it, negative ahead of it. A battery 20 inches ahead has an arm of −20 in, so its moment is negative too.",
      difficulty: 2,
    },
    {
      id: "pf2-p-bag-moment",
      format: "numeric",
      conceptIds: ["datum-arm-moment"],
      prompt: "You put a 60 lb bag in the example trainer's baggage area, 95 inches aft of the datum. What is its moment?",
      given: [
        { label: "Weight", value: "60 lb" },
        { label: "Arm", value: "95 in" },
      ],
      answer: 5700,
      tolerance: 1,
      unit: "lb-in",
      explanation: "Moment = 60 lb × 95 in = 5,700 lb-in. The same bag in a front seat (37 in) would have a moment of only 2,220 lb-in.",
      difficulty: 1,
    },
    {
      id: "pf2-p-empty-record",
      format: "multiple-choice",
      conceptIds: ["empty-weight"],
      prompt: "Where should you find the basic empty weight for the airplane you are about to fly?",
      options: [
        { id: "record", text: "In that airplane's current weight and balance record" },
        {
          id: "brochure",
          text: "In the manufacturer's sales brochure for the model",
          feedback: "A brochure gives a typical figure for the model, not the weight of the actual airplane with its own equipment.",
        },
        {
          id: "other",
          text: "From any other airplane of the same model at your flight school",
          feedback: "Each airplane's empty weight differs with its equipment, paint and repairs. Use the record for this exact airplane.",
        },
      ],
      answer: "record",
      explanation:
        "Each airplane has its own empty weight and CG, kept in its weight and balance record and updated when equipment changes. Use the current figure for the exact airplane you are flying.",
      difficulty: 2,
    },
    {
      id: "pf2-p-payload",
      format: "numeric",
      conceptIds: ["useful-load"],
      prompt: "The example trainer's useful load is 770 lb. With full fuel (50 gal at 6 lb per gallon), how much weight is left for people and baggage?",
      given: [
        { label: "Useful load", value: "770 lb" },
        { label: "Full fuel", value: "50 gal at 6 lb/gal" },
        { label: "Data", value: "Example airplane only" },
      ],
      answer: 470,
      tolerance: 1,
      unit: "lb",
      explanation: "Full fuel weighs 50 × 6 = 300 lb. 770 − 300 = 470 lb is left for people and baggage.",
      difficulty: 2,
    },
    {
      id: "pf2-p-landing-lower",
      format: "true-false",
      conceptIds: ["maximum-weight"],
      prompt: "An airplane's maximum landing weight can be lower than its maximum takeoff weight.",
      answer: true,
      explanation:
        "Many larger airplanes have a maximum landing weight below their maximum takeoff weight, because touchdown loads the structure hard. They must burn off fuel before landing. Many small trainers list just one maximum weight.",
      difficulty: 2,
    },
    {
      id: "pf2-p-max-weight-line",
      format: "identify",
      conceptIds: ["maximum-weight", "cg-range"],
      prompt: "On the example trainer's CG envelope, tap the line that marks the maximum weight.",
      visual: { name: "cg-envelope", props: { showLabels: false }, alt: ENVELOPE_ALT },
      answer: "max-weight",
      explanation:
        "Weight goes up the side of the graph, so the maximum weight is the flat top edge of the envelope, at 2,450 lb for the example trainer. A loading point above it is overweight, wherever its CG is.",
      difficulty: 1,
    },
  ],
};

export default lesson;
