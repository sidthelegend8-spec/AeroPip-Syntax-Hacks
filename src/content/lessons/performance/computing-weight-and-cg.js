import { ACS_PRIVATE, PHAK, WBH } from "../../references";
import { EXAMPLE_NOTICE } from "@/lib/performance/example-airplane";

const ENVELOPE_ALT =
  "The example trainer's CG envelope: weight up the side, CG in inches across the bottom, and the allowed area shaded between the forward limit, the aft limit and the maximum weight.";

const lesson = {
  id: "computing-weight-and-cg",
  subjectId: "performance",
  order: 3,
  title: "Computing Weight and CG",
  summary: "Fill in a load sheet, work out the loaded CG, and check it against the envelope.",
  objective:
    "Complete a loading table, find each moment, compute the loaded CG as total moment divided by total weight, and decide whether the load is inside the CG envelope.",
  estimatedMinutes: 12,
  concepts: [
    {
      id: "moment-math",
      label: "Working out moments",
      description: "Each item's moment is its weight in pounds times its arm in inches. Fuel is first turned into pounds at 6 lb per gallon.",
    },
    {
      id: "cg-formula",
      label: "The CG formula",
      description: "The loaded CG is the total moment divided by the total weight. It is measured in inches from the datum.",
    },
    {
      id: "loading-table",
      label: "The loading table",
      description:
        "A load sheet lists every item with its weight, arm and moment, then adds the weights and the moments to get the totals.",
    },
    {
      id: "envelope-check",
      label: "Checking the envelope",
      description:
        "A load is legal only if the total weight is at or under the maximum and the CG lies between the forward limit for that weight and the aft limit.",
    },
  ],
  references: [
    { ...WBH, section: "Chapter 2: Weight and Balance Theory and Documentation (Determining the Loaded CG)" },
    { ...WBH, section: "Chapter 4: Light Sport Aircraft and Small Airplanes (Determining the Loaded Weight and CG)" },
    { ...PHAK, section: "Chapter 10: Weight and Balance (Principles of Weight and Balance Computations; Weight and Balance Methods)" },
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task F: Performance and Limitations" },
  ],
  steps: [
    {
      type: "concept",
      id: "load-sheet",
      title: "The load sheet",
      body: [
        "Pilots work out the loaded weight and CG with a **loading table**, also called a load sheet. It has a row for each part of the load and three columns: **weight**, **arm** and **moment**.",
        "The first row is always the empty airplane, copied from its weight and balance record. Then come the people, the baggage and the fuel. The arms are fixed for each seat or compartment and are printed in the flight manual, so you only fill in the weights.",
        "Fuel is measured in gallons, so turn it into pounds first: about **6 lb per gallon** for aviation gasoline. Then multiply each weight by its arm to get its **moment**, and add up the weight column and the moment column.",
      ],
      callouts: [
        {
          kind: "example",
          title: "One load in the example trainer",
          text: `Empty: 1,680 lb × 38 in = 63,840 lb-in. Front seats: 320 lb × 37 in = 11,840 lb-in. Rear seats: empty. Baggage: 40 lb × 95 in = 3,800 lb-in. Fuel: 40 gal = 240 lb, × 48 in = 11,520 lb-in. Totals: 2,280 lb and 91,000 lb-in. ${EXAMPLE_NOTICE}`,
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf3-steps-order",
        format: "order",
        conceptIds: ["loading-table", "cg-formula"],
        prompt: "Put the steps of a weight and balance check in order.",
        items: [
          { id: "weights", text: "Write down the weight of each item, turning fuel gallons into pounds" },
          { id: "moments", text: "Multiply each weight by its arm to get its moment" },
          { id: "totals", text: "Add up all the weights and all the moments" },
          { id: "divide", text: "Divide the total moment by the total weight to find the CG" },
          { id: "envelope", text: "Check the weight and CG against the envelope" },
        ],
        explanation:
          "Weights come first, because each moment needs a weight. The moments are added into a total, the total moment divided by the total weight gives the CG, and only then can you check the result against the limits.",
        difficulty: 1,
      },
    },
    {
      type: "question",
      question: {
        id: "pf3-fuel-moment",
        format: "numeric",
        conceptIds: ["moment-math"],
        prompt: "You load 30 gallons of fuel into the example trainer. The fuel's arm is 48 in. What is the fuel's moment?",
        given: [
          { label: "Fuel", value: "30 gal at 6 lb/gal" },
          { label: "Arm", value: "48 in" },
        ],
        answer: 8640,
        tolerance: 1,
        unit: "lb-in",
        explanation: "First turn gallons into pounds: 30 × 6 = 180 lb. Then moment = 180 lb × 48 in = 8,640 lb-in.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "cg-formula",
      title: "Finding the CG",
      body: [
        "Once you have the totals, the CG is one division: **CG = total moment ÷ total weight**. The answer is in inches from the datum.",
        "For the load above: 91,000 ÷ 2,280 = **39.9 in** aft of the datum.",
        "Why not just average the arms? Because heavy items pull the CG toward themselves more than light ones. Using moments gives each item a say in proportion to its weight, which is exactly what the balance point does.",
      ],
      callouts: [
        {
          kind: "note",
          text: "A quick sanity check: the loaded CG must fall between the smallest and largest arms you used. If your answer lands outside them, an arithmetic step has gone wrong.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf3-cg-calc",
        format: "numeric",
        conceptIds: ["cg-formula"],
        prompt: "A load sheet for the example trainer adds up to these totals. Where is the CG? Round to one decimal place.",
        given: [
          { label: "Total weight", value: "2,360 lb" },
          { label: "Total moment", value: "98,840 lb-in" },
        ],
        answer: 41.9,
        tolerance: 0.1,
        unit: "in aft of datum",
        explanation: "CG = total moment ÷ total weight = 98,840 ÷ 2,360 = 41.9 in aft of the datum.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "pf3-why-moments",
        format: "multiple-choice",
        conceptIds: ["moment-math", "cg-formula"],
        prompt: "Why do we add up moments to find the CG, instead of averaging the arms of everything on board?",
        options: [
          { id: "weighted", text: "Heavier items move the balance point more, and moments account for each item's weight" },
          {
            id: "faster",
            text: "Moments are quicker to add than arms, so they save time",
            feedback: "Speed is not the reason. Averaging arms would simply give the wrong answer, because it treats a 10 lb bag like a 200 lb person.",
          },
          {
            id: "same",
            text: "It makes no difference; averaging the arms gives the same CG",
            feedback: "An average of arms ignores weight. A heavy pilot and a light bag would count equally, which is not how balance works.",
          },
        ],
        answer: "weighted",
        explanation:
          "A balance point depends on how heavy each item is and how far it is from the datum. Moment is weight times arm, so adding moments and dividing by the total weight gives a weighted average where heavy items count more.",
        difficulty: 3,
      },
    },
    {
      type: "concept",
      id: "envelope-check",
      title: "Checking the envelope",
      body: [
        "A load is legal only when **both** of these are true: the total weight is **at or under the maximum weight**, and the CG is **between the forward limit and the aft limit** for that weight.",
        "Watch the sloping forward limit. On the example trainer, any CG from 35.0 in is fine up to 1,950 lb. Above that, the forward limit moves back, reaching 40.0 in at 2,450 lb. At 2,360 lb, for example, the forward limit is 39.1 in.",
        "Plot the point on the envelope graph, or compare the numbers with the limits table in the flight manual. A point inside the shaded area means the airplane is properly loaded.",
      ],
      visual: {
        name: "cg-envelope",
        props: { points: [{ label: "This load", cgIn: 41.9, weightLb: 2360 }] },
        alt: "The example trainer's CG envelope with one loading point at 2,360 lb and 41.9 in, inside the shaded area.",
      },
      callouts: [
        {
          kind: "example",
          text: `The load of 2,360 lb with its CG at 41.9 in is inside the envelope: it is under 2,450 lb, behind the 39.1 in forward limit and ahead of the 46.0 in aft limit. ${EXAMPLE_NOTICE}`,
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf3-sloped-limit",
        format: "true-false",
        conceptIds: ["envelope-check"],
        prompt: "For the example trainer, any load under 2,450 lb with a CG between 35.0 in and 46.0 in is within limits.",
        answer: false,
        explanation:
          "The forward limit is 35.0 in only up to 1,950 lb. Above that it slopes back to 40.0 in at 2,450 lb. A heavy load with its CG at 36 in, for example, is ahead of the forward limit even though 36 is between 35 and 46.",
        difficulty: 2,
      },
    },
    {
      type: "interactive",
      id: "try-load-lab",
      title: "Try the Load and Balance Lab",
      widget: "load-and-balance-lab",
      body: [
        "Load the example trainer with the sliders and watch the **load sheet** and the **point on the envelope** update together. Check one moment by hand to see that the table matches what you learned.",
        "Try three loads: two heavy people up front with nothing else, a full back seat with a full baggage area, and every seat full with full fuel. See which limit each one breaks and how the lab suggests fixing it.",
        "Example airplane only. Never use these numbers for a real flight; use your airplane's POH.",
      ],
    },
    {
      type: "question",
      question: {
        id: "pf3-forward-out",
        format: "scenario",
        conceptIds: ["envelope-check"],
        scenario: `Your load sheet for the example trainer gives a total weight of 2,300 lb and a CG of 38.0 in. At 2,300 lb, the forward limit is 38.5 in and the aft limit is 46.0 in. ${EXAMPLE_NOTICE}`,
        prompt: "Is this load within limits?",
        options: [
          { id: "forward", text: "No, the CG is ahead of the forward limit, so the airplane is too nose heavy" },
          {
            id: "fine",
            text: "Yes, because 2,300 lb is under the maximum weight",
            feedback: "The weight is fine, but the CG must also be inside its limits. 38.0 in is ahead of the 38.5 in forward limit.",
          },
          {
            id: "aft",
            text: "No, the CG is behind the aft limit, so the airplane is too tail heavy",
            feedback: "38.0 in is far ahead of the 46.0 in aft limit. The problem is at the other end of the range.",
          },
        ],
        answer: "forward",
        explanation:
          "The weight passes, but 38.0 in is 0.5 in ahead of the forward limit at this weight. Moving some weight aft, such as a passenger to the back seat or a bag to the baggage area, would bring the CG back inside.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "pf3-p-pilot-moment",
      format: "numeric",
      conceptIds: ["moment-math"],
      prompt: "A 190 lb pilot sits in the example trainer's front seat, 37 inches aft of the datum. What is the pilot's moment?",
      given: [
        { label: "Weight", value: "190 lb" },
        { label: "Arm", value: "37 in" },
      ],
      answer: 7030,
      tolerance: 1,
      unit: "lb-in",
      explanation: "Moment = 190 lb × 37 in = 7,030 lb-in.",
      difficulty: 1,
    },
    {
      id: "pf3-p-total-weight",
      format: "numeric",
      conceptIds: ["loading-table"],
      prompt: "Add up the total weight of this load in the example trainer.",
      given: [
        { label: "Empty airplane", value: "1,680 lb" },
        { label: "Front seats", value: "310 lb" },
        { label: "Baggage", value: "50 lb" },
        { label: "Fuel", value: "35 gal at 6 lb/gal" },
      ],
      answer: 2250,
      tolerance: 1,
      unit: "lb",
      explanation: "Fuel: 35 × 6 = 210 lb. Total: 1,680 + 310 + 50 + 210 = 2,250 lb, which is under the 2,450 lb maximum.",
      difficulty: 1,
    },
    {
      id: "pf3-p-cg-calc",
      format: "numeric",
      conceptIds: ["cg-formula", "moment-math"],
      prompt: "Work out the CG of the same load. Round to one decimal place.",
      given: [
        { label: "Empty airplane", value: "1,680 lb, moment 63,840 lb-in" },
        { label: "Front seats", value: "310 lb at 37 in" },
        { label: "Baggage", value: "50 lb at 95 in" },
        { label: "Fuel", value: "210 lb at 48 in" },
      ],
      answer: 40.1,
      tolerance: 0.1,
      unit: "in aft of datum",
      explanation:
        "Moments: front 310 × 37 = 11,470; baggage 50 × 95 = 4,750; fuel 210 × 48 = 10,080. Total moment = 63,840 + 11,470 + 4,750 + 10,080 = 90,140 lb-in. CG = 90,140 ÷ 2,250 = 40.1 in.",
      difficulty: 2,
    },
    {
      id: "pf3-p-columns",
      format: "match",
      conceptIds: ["loading-table", "cg-formula"],
      prompt: "Match each part of a load sheet to what goes in it.",
      pairs: [
        { id: "weight", term: "Weight column", definition: "How heavy each item is, in pounds" },
        { id: "arm", term: "Arm column", definition: "How far each item is from the datum, in inches" },
        { id: "moment", term: "Moment column", definition: "Each item's weight times its arm" },
        { id: "cg", term: "Loaded CG", definition: "The total moment divided by the total weight" },
      ],
      explanation:
        "Each row of a load sheet holds a weight, an arm and their product, the moment. The column totals give the total weight and total moment, and dividing them gives the loaded CG.",
      difficulty: 2,
    },
    {
      id: "pf3-p-aft-out",
      format: "multiple-choice",
      conceptIds: ["envelope-check"],
      prompt: `A load in the example trainer weighs 2,100 lb with its CG at 46.4 in. The limits at that weight are 36.5 in forward and 46.0 in aft. What is wrong? ${EXAMPLE_NOTICE}`,
      options: [
        { id: "aft", text: "The CG is behind the aft limit" },
        {
          id: "heavy",
          text: "The airplane is over its maximum weight",
          feedback: "2,100 lb is well under the 2,450 lb maximum. The weight is fine.",
        },
        {
          id: "forward",
          text: "The CG is ahead of the forward limit",
          feedback: "46.4 in is far behind the 36.5 in forward limit. The problem is at the aft end.",
        },
      ],
      answer: "aft",
      explanation:
        "46.4 in is 0.4 in behind the 46.0 in aft limit, so the airplane is tail heavy. Moving baggage or a rear passenger forward would fix it.",
      difficulty: 2,
    },
    {
      id: "pf3-p-heavy-in-range",
      format: "scenario",
      conceptIds: ["envelope-check"],
      scenario: `A load sheet for the example trainer gives 2,480 lb with the CG at 42.0 in. The CG limits at the maximum weight are 40.0 in to 46.0 in. ${EXAMPLE_NOTICE}`,
      prompt: "What is the right call?",
      options: [
        { id: "remove", text: "The load is not legal, because it is over the 2,450 lb maximum; remove at least 30 lb" },
        {
          id: "fine",
          text: "The load is fine, because the CG is between the limits",
          feedback: "A CG inside the range does not make up for too much weight. Both limits must be met.",
        },
        {
          id: "move",
          text: "Move a bag forward, because the CG is too far aft",
          feedback: "The CG is not the problem here. Moving weight around does not change the total weight.",
        },
      ],
      answer: "remove",
      explanation:
        "2,480 lb is 30 lb over the maximum weight, so the load is not legal however good the balance looks. Take off at least 30 lb, such as fuel or baggage, then work out the CG again, because removing weight moves it too.",
      difficulty: 3,
    },
  ],
};

export default lesson;
