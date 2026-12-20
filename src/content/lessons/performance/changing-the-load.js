import { ACS_PRIVATE, PHAK, WBH } from "../../references";
import { EXAMPLE_NOTICE } from "@/lib/performance/example-airplane";

const lesson = {
  id: "changing-the-load",
  subjectId: "performance",
  order: 4,
  title: "Changing the Load",
  summary: "Work out how burning fuel, moving a bag or adding a passenger moves the CG, and check the landing too.",
  objective:
    "Find the new weight and CG after fuel is burned, weight is shifted, or weight is added or removed, and check that the airplane is still within limits for landing.",
  estimatedMinutes: 11,
  concepts: [
    {
      id: "fuel-burn-cg",
      label: "Fuel burn and the CG",
      description:
        "Burning fuel removes weight at the fuel tanks' arm, so the CG moves away from the tanks. How far it moves depends on how far the tanks are from the CG.",
    },
    {
      id: "shifting-weight",
      label: "Shifting weight",
      description:
        "Moving an item changes the moment but not the total weight. The CG moves by the weight moved times the distance moved, divided by the total weight.",
    },
    {
      id: "removing-weight",
      label: "Adding and removing weight",
      description:
        "Adding or removing an item changes both the total weight and the total moment. Removing weight behind the CG moves the CG forward; removing weight ahead of it moves the CG aft.",
    },
    {
      id: "landing-weight-cg",
      label: "Landing weight and CG",
      description:
        "A load that is legal for takeoff must also be legal for landing, after the planned fuel is burned. Check the landing weight and the landing CG.",
    },
  ],
  references: [
    { ...WBH, section: "Chapter 2: Weight and Balance Theory and Documentation (Shifting the CG; Adding or Removing Weight)" },
    { ...WBH, section: "Chapter 4: Light Sport Aircraft and Small Airplanes (Determining the Loaded Weight and CG)" },
    { ...PHAK, section: "Chapter 10: Weight and Balance (Weight Changes; Weight Shift Computations; Weight Addition or Removal)" },
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task F: Performance and Limitations" },
  ],
  steps: [
    {
      type: "concept",
      id: "loads-change",
      title: "The load does not stay put",
      body: [
        "A load sheet describes the airplane at one moment. During a trip the load changes: **fuel burns off**, a passenger may move seats, and bags get added or left behind at a stop.",
        "Every change in weight, or in where weight sits, moves the CG. There are two ways to find the new CG: **redo the load sheet** with the new numbers, which always works, or use a **shortcut** for a simple move.",
        "Both rest on the same idea from the last lesson: CG = total moment ÷ total weight. Change either total, and the CG changes.",
      ],
      callouts: [
        {
          kind: "example",
          title: "The load used in this lesson",
          text: `The example trainer at takeoff: 2,280 lb, total moment 91,000 lb-in, CG 39.9 in. That is the empty airplane, 320 lb up front, 40 lb of baggage and 40 gal of fuel. ${EXAMPLE_NOTICE}`,
        },
      ],
    },
    {
      type: "concept",
      id: "fuel-burn",
      title: "Burning fuel moves the CG",
      body: [
        "Fuel burns from the tanks, so you lose its weight **at the tanks' arm**. The CG moves **away from the tanks**: if the tanks are behind the CG, the CG moves forward as fuel burns; if they are ahead, it moves aft.",
        "To find the landing CG, subtract the burned fuel's weight and moment from the totals, then divide again. In the example trainer, the tanks sit at 48 in, behind the loaded CG, so the CG creeps **forward** during the flight.",
        "In many small airplanes the fuel is in the wings very close to the CG, so burning it moves the CG only a little. Always check, because some airplanes have tanks far from the CG.",
      ],
      visual: {
        name: "cg-envelope",
        props: {
          points: [
            { label: "Takeoff", cgIn: 39.9, weightLb: 2280 },
            { label: "Landing", cgIn: 39.2, weightLb: 2100 },
          ],
        },
        alt: "The example trainer's CG envelope with a takeoff point at 2,280 lb and 39.9 in and a landing point at 2,100 lb and 39.2 in, both inside the shaded area and joined by a line.",
      },
      callouts: [
        {
          kind: "example",
          text: `Burn 30 gal (180 lb) from the takeoff load: 2,280 − 180 = 2,100 lb, and 91,000 − (180 × 48) = 91,000 − 8,640 = 82,360 lb-in. Landing CG = 82,360 ÷ 2,100 = 39.2 in, 0.7 in further forward. ${EXAMPLE_NOTICE}`,
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf4-burn-direction",
        format: "true-false",
        conceptIds: ["fuel-burn-cg"],
        prompt: "In the example trainer, the fuel tanks sit at 48 in, behind the loaded CG. As the fuel burns, the CG moves aft.",
        answer: false,
        explanation:
          "Removing weight behind the CG lets the CG move forward, away from where the weight came off. In the example trainer the CG creeps forward during the flight.",
        difficulty: 1,
      },
    },
    {
      type: "question",
      question: {
        id: "pf4-landing-cg",
        format: "numeric",
        conceptIds: ["fuel-burn-cg", "landing-weight-cg"],
        prompt: "The example trainer takes off with these totals and burns 20 gal of fuel on the way. Where is the CG at landing? Round to one decimal place.",
        given: [
          { label: "Takeoff weight", value: "2,280 lb" },
          { label: "Takeoff moment", value: "91,000 lb-in" },
          { label: "Fuel burned", value: "20 gal at 6 lb/gal, arm 48 in" },
        ],
        answer: 39.5,
        tolerance: 0.1,
        unit: "in aft of datum",
        explanation:
          "Fuel burned: 20 × 6 = 120 lb, with a moment of 120 × 48 = 5,760 lb-in. Landing weight: 2,280 − 120 = 2,160 lb. Landing moment: 91,000 − 5,760 = 85,240 lb-in. Landing CG = 85,240 ÷ 2,160 = 39.5 in.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "landing-check",
      title: "Check the landing, too",
      body: [
        "A load that is legal for takeoff must also be legal when you land. Work out the **landing weight** (takeoff weight minus the fuel you plan to burn) and the **landing CG**, and check both against the limits.",
        "Some airplanes have a **maximum landing weight** lower than the maximum takeoff weight. If you had to turn back soon after takeoff, you could be too heavy to land, which is why the flight manual may tell you to burn off fuel first.",
        "The landing CG matters most when fuel burn moves the CG toward a limit. If the tanks are ahead of the CG, a load near the aft limit at takeoff gets more tail heavy with every gallon burned.",
      ],
      callouts: [
        {
          kind: "safety",
          text: "Landing is when you need the elevator most, to flare. A CG that drifts past a limit during the flight can make the landing the hardest part of the trip.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf4-tanks-ahead",
        format: "scenario",
        conceptIds: ["landing-weight-cg", "fuel-burn-cg"],
        scenario:
          "You are studying a different made-up airplane whose fuel tanks sit ahead of the loaded CG. Your takeoff load puts the CG just inside the aft limit. The flight will burn most of the fuel.",
        prompt: "What should you expect, and what should you do?",
        options: [
          { id: "aft-landing", text: "The CG will move aft as fuel burns, so check the landing CG and move weight forward if it passes the limit" },
          {
            id: "forward-landing",
            text: "The CG will move forward as fuel burns, so the landing will be even safer",
            feedback: "With the tanks ahead of the CG, burning fuel removes weight from the front, so the CG moves aft, toward the limit.",
          },
          {
            id: "no-change",
            text: "Nothing to do, because a load that is legal at takeoff stays legal",
            feedback: "Fuel burn changes the weight and the CG during the flight. A takeoff check alone does not cover the landing.",
          },
        ],
        answer: "aft-landing",
        explanation:
          "Removing weight ahead of the CG moves the CG aft. Starting just inside the aft limit, the airplane can pass it before landing. Work out the landing CG before the flight and move weight forward, or carry less in the back, so both ends of the trip are inside the limits.",
        difficulty: 3,
      },
    },
    {
      type: "concept",
      id: "shifting-weight",
      title: "Moving weight around",
      body: [
        "Moving an item inside the airplane, such as a bag from the baggage area to a seat, does **not change the total weight**. It only changes the total moment, by the item's weight times the distance it moved.",
        "That gives a handy shortcut from the *Aircraft Weight and Balance Handbook*: **change in CG = weight moved × distance moved ÷ total weight**. The CG moves the same way as the item.",
        "This is how pilots fix a load that is slightly out of balance. To fix a tail-heavy load, move something heavy forward. To fix a nose-heavy load, move something aft.",
      ],
      callouts: [
        {
          kind: "example",
          text: `A 2,360 lb load has its CG at 41.9 in. Move a 30 lb bag from the baggage area (95 in) to a rear seat (73 in), 22 in forward. Change in CG = 30 × 22 ÷ 2,360 = 0.28 in, so the new CG is about 41.6 in. ${EXAMPLE_NOTICE}`,
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf4-move-bag",
        format: "multiple-choice",
        conceptIds: ["shifting-weight"],
        prompt: "You move a bag from the baggage area to an empty front seat. What happens?",
        options: [
          { id: "cg-forward", text: "The total weight stays the same and the CG moves forward" },
          {
            id: "lighter",
            text: "The airplane gets lighter and the CG moves forward",
            feedback: "The bag is still on board, so the total weight does not change. Only its position, and so the moment, changes.",
          },
          {
            id: "cg-aft",
            text: "The total weight stays the same and the CG moves aft",
            feedback: "The bag moved forward, and the CG always moves the same way as the item you move.",
          },
        ],
        answer: "cg-forward",
        explanation:
          "Shifting weight inside the airplane leaves the total weight unchanged. The bag's moment gets smaller because its arm is shorter, so the total moment drops and the CG moves forward.",
        difficulty: 1,
      },
    },
    {
      type: "question",
      question: {
        id: "pf4-shift-cg",
        format: "numeric",
        conceptIds: ["shifting-weight"],
        prompt: "A 2,400 lb airplane has its CG at 45.8 in, close to the 46.0 in aft limit. You move a 60 lb bag from the baggage area (95 in) to a front seat (37 in). How far forward does the CG move? Round to two decimal places.",
        given: [
          { label: "Total weight", value: "2,400 lb" },
          { label: "Bag", value: "60 lb, moved from 95 in to 37 in" },
        ],
        answer: 1.45,
        tolerance: 0.05,
        unit: "in",
        explanation:
          "The bag moves 95 − 37 = 58 in forward. Change in CG = 60 × 58 ÷ 2,400 = 1.45 in, so the CG moves from 45.8 in to about 44.4 in, comfortably inside the aft limit.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "adding-removing",
      title: "Adding and removing weight",
      body: [
        "When an item comes **off** the airplane, both totals change. Subtract its weight from the total weight and its moment from the total moment, then divide again. When an item comes **on**, add instead.",
        "The direction is easy to predict. Removing weight **behind** the CG moves the CG **forward**. Removing weight **ahead** of it moves the CG **aft**. Adding weight does the opposite: the CG moves toward the new item.",
        "Because removing weight moves the CG, fixing an overweight load always needs a second check. Taking bags out of the back makes the airplane lighter and also more nose heavy.",
      ],
      callouts: [
        {
          kind: "example",
          text: `From the 2,280 lb takeoff load (91,000 lb-in), take out the 40 lb bag at 95 in: 2,280 − 40 = 2,240 lb, and 91,000 − 3,800 = 87,200 lb-in. New CG = 87,200 ÷ 2,240 = 38.9 in. ${EXAMPLE_NOTICE}`,
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf4-add-passenger",
        format: "numeric",
        conceptIds: ["removing-weight"],
        prompt: "At a fuel stop, a 150 lb passenger joins you in the example trainer's rear seat (73 in). Before they board, the airplane weighs 2,100 lb with a total moment of 82,360 lb-in. What is the new CG? Round to one decimal place.",
        given: [
          { label: "Before", value: "2,100 lb, 82,360 lb-in" },
          { label: "Passenger", value: "150 lb at 73 in" },
        ],
        answer: 41.5,
        tolerance: 0.1,
        unit: "in aft of datum",
        explanation:
          "New weight: 2,100 + 150 = 2,250 lb. Passenger's moment: 150 × 73 = 10,950 lb-in. New moment: 82,360 + 10,950 = 93,310 lb-in. New CG = 93,310 ÷ 2,250 = 41.5 in. Adding weight behind the CG moved it aft.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "pf4-p-remove-direction",
      format: "multiple-choice",
      conceptIds: ["removing-weight"],
      prompt: "You take a heavy box out of the baggage area, which is behind the airplane's CG. Which way does the CG move?",
      options: [
        { id: "forward", text: "Forward" },
        { id: "aft", text: "Aft", feedback: "Removing weight from behind the CG takes away aft moment, so the CG moves forward, away from where the box was." },
        {
          id: "stays",
          text: "It stays where it is",
          feedback: "Removing weight anywhere except exactly at the CG moves the CG.",
        },
      ],
      answer: "forward",
      explanation:
        "The CG moves away from weight that is removed. Taking weight off behind the CG makes the airplane more nose heavy, so after unloading baggage it is worth checking the forward limit.",
      difficulty: 2,
    },
    {
      id: "pf4-p-shift-small",
      format: "numeric",
      conceptIds: ["shifting-weight"],
      prompt: "A 2,000 lb airplane has its CG at 46.3 in, behind its 46.0 in aft limit. How far forward does the CG move if a 20 lb bag moves 40 inches forward? Round to two decimal places.",
      given: [
        { label: "Total weight", value: "2,000 lb" },
        { label: "Bag", value: "20 lb, moved 40 in forward" },
      ],
      answer: 0.4,
      tolerance: 0.02,
      unit: "in",
      explanation:
        "Change in CG = 20 × 40 ÷ 2,000 = 0.40 in forward. The CG moves from 46.3 in to 45.9 in, just inside the aft limit.",
      difficulty: 2,
    },
    {
      id: "pf4-p-landing-weight",
      format: "numeric",
      conceptIds: ["landing-weight-cg", "fuel-burn-cg"],
      prompt: "The example trainer takes off at 2,330 lb for a 2-hour flight, burning 8.5 gallons per hour. What will it weigh when it lands?",
      given: [
        { label: "Takeoff weight", value: "2,330 lb" },
        { label: "Fuel burn", value: "8.5 gal per hour for 2 hours, 6 lb/gal" },
      ],
      answer: 2228,
      tolerance: 1,
      unit: "lb",
      explanation: "Fuel burned: 8.5 × 2 = 17 gal, and 17 × 6 = 102 lb. Landing weight: 2,330 − 102 = 2,228 lb.",
      difficulty: 1,
    },
    {
      id: "pf4-p-turn-back",
      format: "scenario",
      conceptIds: ["landing-weight-cg"],
      scenario:
        "A made-up twin-engine airplane has a maximum takeoff weight of 6,800 lb and a maximum landing weight of 6,500 lb. You take off at 6,800 lb, and ten minutes later a passenger feels ill and you want to turn back.",
      prompt: "What weight problem should you think about?",
      options: [
        { id: "overweight-landing", text: "You may still be above the 6,500 lb maximum landing weight, so the flight manual's procedure for landing heavy matters" },
        {
          id: "none",
          text: "None, because the airplane was legal at takeoff",
          feedback: "Being legal for takeoff does not make you legal for landing when the landing limit is lower.",
        },
        {
          id: "too-light",
          text: "The airplane will be too light to land safely",
          feedback: "There is no minimum landing weight problem here. The concern is landing above the maximum.",
        },
      ],
      answer: "overweight-landing",
      explanation:
        "Ten minutes of flight burns far less than 300 lb of fuel, so the airplane is probably still over its maximum landing weight. A real flight manual explains what to do, such as burning or dumping fuel first, and a pilot in a true emergency may land heavy and have the airplane inspected afterward.",
      difficulty: 2,
    },
    {
      id: "pf4-p-remove-cg",
      format: "numeric",
      conceptIds: ["removing-weight"],
      prompt: "The example trainer weighs 2,280 lb with a total moment of 91,000 lb-in. You remove a 30 lb bag from the baggage area (95 in). What is the new CG? Round to one decimal place.",
      given: [
        { label: "Before", value: "2,280 lb, 91,000 lb-in" },
        { label: "Bag removed", value: "30 lb at 95 in" },
      ],
      answer: 39.2,
      tolerance: 0.1,
      unit: "in aft of datum",
      explanation:
        "New weight: 2,280 − 30 = 2,250 lb. Bag's moment: 30 × 95 = 2,850 lb-in. New moment: 91,000 − 2,850 = 88,150 lb-in. New CG = 88,150 ÷ 2,250 = 39.2 in, further forward than 39.9 in because the bag was behind the CG.",
      difficulty: 2,
    },
    {
      id: "pf4-p-fix-aft",
      format: "multiple-choice",
      conceptIds: ["shifting-weight"],
      prompt: "Your load is under the maximum weight, but the CG is 0.3 in behind the aft limit. Which change fixes it best?",
      options: [
        { id: "move-forward", text: "Move a heavy bag from the baggage area to a front seat" },
        {
          id: "more-bags",
          text: "Add another bag to the baggage area",
          feedback: "Adding weight far aft pulls the CG further aft and makes the problem worse.",
        },
        {
          id: "swap-rear",
          text: "Move the heaviest front passenger to a rear seat",
          feedback: "Moving a heavy person aft moves the CG aft too, which makes the problem worse.",
        },
      ],
      answer: "move-forward",
      explanation:
        "The CG moves the same way as the weight you shift. Moving a heavy item forward is the simplest fix for a tail-heavy load. Afterward, work out the new CG to make sure it is inside the limits.",
      difficulty: 2,
    },
  ],
};

export default lesson;
