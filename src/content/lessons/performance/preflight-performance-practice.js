import { ACS_PRIVATE, PHAK, cfr14 } from "../../references";
import { EXAMPLE_NOTICE } from "@/lib/performance/example-airplane";

const TRIP =
  "Trip plan: the example trainer from fictional Eagle Lake (EGL, elevation 980 ft, runway 9/27, 3,200 ft, paved) to fictional Granite City. Pilot 180 lb and front passenger 150 lb, rear passenger 140 lb, 40 lb of baggage, 40 gal of fuel. Example data, not live weather.";

const lesson = {
  id: "preflight-performance-practice",
  subjectId: "performance",
  order: 9,
  title: "Preflight Performance Practice",
  summary: "Put it all together: load a real-feeling trip, check the runway with a margin, and make the go or no-go call.",
  objective:
    "Run a complete preflight performance check for a trip: weight and CG for takeoff and landing, density altitude, corrected takeoff distance against the runway with a safety margin, and a clear go, change or no-go decision.",
  estimatedMinutes: 13,
  concepts: [
    {
      id: "preflight-loading-check",
      label: "Preflight loading check",
      description:
        "Before each flight, use real weights to check the total weight, baggage limits and CG for both takeoff and landing.",
    },
    {
      id: "runway-margin",
      label: "Runway margin",
      description:
        "Compare the corrected takeoff and landing distances with the runway, and add a personal safety margin, because the book numbers come from a new airplane flown by a test pilot.",
    },
    {
      id: "performance-go-no-go",
      label: "Performance go or no-go",
      description:
        "When the numbers do not fit with margin, change the plan: carry less, wait for cooler air, use a better runway or airport, or do not go.",
    },
  ],
  references: [
    cfr14("91.103", "Preflight action"),
    { ...PHAK, section: "Chapter 2: Aeronautical Decision-Making (PAVE checklist: aircraft performance figures)" },
    { ...PHAK, section: "Chapter 10: Weight and Balance; Chapter 11: Aircraft Performance (Performance Charts)" },
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task F: Performance and Limitations" },
  ],
  steps: [
    {
      type: "concept",
      id: "the-check",
      title: "One check, many parts",
      body: [
        "Everything in this course comes together before a real flight. A pilot works through the **load**, the **air**, the **runway** and the **fuel**, then makes one decision.",
        "In this lesson you will plan one trip from start to finish. First the weight and balance for takeoff and landing, then the density altitude, then the takeoff distance with corrections and a margin, and finally the call: go, change the plan, or stay.",
      ],
      callouts: [{ kind: "example", title: "The trip", text: `${TRIP} ${EXAMPLE_NOTICE}` }],
    },
    {
      type: "question",
      question: {
        id: "pf9-check-order",
        format: "order",
        conceptIds: ["preflight-loading-check", "performance-go-no-go"],
        prompt: "Put the parts of a preflight performance check in a sensible order.",
        items: [
          { id: "weights", text: "Get the real weights of the people, bags and fuel" },
          { id: "load", text: "Work out the weight and CG for takeoff and landing" },
          { id: "air", text: "Find the pressure altitude and density altitude" },
          { id: "distance", text: "Read the takeoff and landing distances and apply the corrections" },
          { id: "decide", text: "Compare them with the runway, with a margin, and decide" },
        ],
        explanation:
          "The load comes first, because weight affects every later number. The air comes next, because the tables need pressure altitude and temperature. Then the distances, and only then the comparison and the decision.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "loading-check",
      title: "Step 1: the load",
      body: [
        "Use **real weights**. Ask your passengers what they weigh and weigh the bags; guesses tend to come out light. Check the fuel by looking in the tanks, not only at the gauges.",
        "For this trip the load sheet adds up to **2,430 lb** with a total moment of **101,590 lb-in**. That is 20 lb under the maximum weight, and the baggage is well under its 120 lb limit.",
        "Then check the landing. The flight should burn about 12 gal (72 lb). Landing weight: 2,358 lb. Landing moment: 101,590 − (72 × 48) = 98,134 lb-in, so the landing CG is about 41.6 in, still inside the limits.",
      ],
      visual: {
        name: "cg-envelope",
        props: {
          points: [
            { label: "Takeoff", cgIn: 41.8, weightLb: 2430 },
            { label: "Landing", cgIn: 41.6, weightLb: 2358 },
          ],
        },
        alt: "The example trainer's CG envelope with a takeoff point at 2,430 lb and 41.8 in and a landing point at 2,358 lb and 41.6 in, both inside the shaded area.",
      },
      callouts: [
        {
          kind: "example",
          text: `Load sheet: empty 1,680 lb (63,840 lb-in), front 330 lb × 37 = 12,210, rear 140 lb × 73 = 10,220, baggage 40 lb × 95 = 3,800, fuel 240 lb × 48 = 11,520. Totals: 2,430 lb and 101,590 lb-in. ${EXAMPLE_NOTICE}`,
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf9-trip-cg",
        format: "numeric",
        conceptIds: ["preflight-loading-check"],
        prompt: "Using the trip's totals, where is the takeoff CG? Round to one decimal place.",
        given: [
          { label: "Total weight", value: "2,430 lb" },
          { label: "Total moment", value: "101,590 lb-in" },
        ],
        answer: 41.8,
        tolerance: 0.1,
        unit: "in aft of datum",
        explanation:
          "CG = 101,590 ÷ 2,430 = 41.8 in. At 2,430 lb the forward limit is 39.8 in and the aft limit is 46.0 in, so the takeoff CG is inside the envelope.",
        difficulty: 2,
      },
    },
    {
      type: "interactive",
      id: "load-the-trip",
      title: "Load the trip in the lab",
      widget: "load-and-balance-lab",
      body: [
        "Set the lab to this trip: **330 lb** in the front seats, **140 lb** in the rear, **40 lb** of baggage and **40 gal** of fuel. Check that the lab shows 2,430 lb and a CG of about 41.8 in.",
        "Turn on the landing point and burn 12 gal to see the landing CG. Then raise the baggage to its 120 lb maximum and watch the total weight pass 2,450 lb.",
        "Example airplane only. Never use these numbers for a real flight; use your airplane's POH.",
      ],
    },
    {
      type: "question",
      question: {
        id: "pf9-extra-bags",
        format: "scenario",
        conceptIds: ["preflight-loading-check", "performance-go-no-go"],
        scenario: `At the airplane, your rear passenger arrives with 150 lb of bags instead of the 40 lb you planned. Everything else is as planned: 2,430 lb before the extra bags. ${EXAMPLE_NOTICE}`,
        prompt: "What is the problem, and what is a good fix?",
        options: [
          { id: "both", text: "Over the 120 lb baggage limit and over the maximum weight; leave at least 90 lb of bags behind and redo the sheet" },
          {
            id: "cg-only",
            text: "Only the CG moves aft; put the extra bags on the rear seat and go",
            feedback: "The rear seat is taken, and the problem is not only balance. 110 lb more makes the airplane 2,540 lb, 90 lb over the maximum.",
          },
          {
            id: "fuel",
            text: "Nothing serious; burn off the extra weight during the taxi",
            feedback: "A taxi burns about a gallon, roughly 6 lb. That does not come close to fixing 90 lb of overweight or an overloaded baggage area.",
          },
        ],
        answer: "both",
        explanation:
          "150 lb of bags breaks the 120 lb baggage limit, and the extra 110 lb takes the airplane to 2,540 lb, 90 lb over the maximum. Leaving at least 90 lb of bags behind fixes both: 60 lb of bags keeps the total at 2,450 lb. Then work out the new CG before you go.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "runway-margin",
      title: "Step 2: the air and the runway",
      body: [
        "At 10 am at Eagle Lake it is **25 °C** and the altimeter setting is **29.82**. Pressure altitude: 980 + 100 = **1,080 ft**. Standard temperature there is about 13 °C, so the density altitude is about **2,540 ft**.",
        "The example takeoff table has no 1,080 ft row or 25 °C column, so round up to the **2,000 ft** row and the **30 °C** column: **2,170 ft** to clear 50 ft. The wind is from 090° at 9 kt, straight down runway 9, so take off 10%: about **1,953 ft**.",
        "Now the margin. The FAA's handbook reminds pilots that performance figures come from a **brand new airplane flown by a professional test pilot**. Your airplane, your technique and the real runway can all do worse. Many pilots add a **personal margin**, such as **50%** of the chart distance, and do not go unless it fits.",
      ],
      callouts: [
        {
          kind: "example",
          text: `1,953 ft × 1.5 ≈ 2,930 ft, which fits on the 3,200 ft runway with room to spare. This morning is a go. ${EXAMPLE_NOTICE}`,
        },
        {
          kind: "note",
          text: "A 50% margin is one common personal rule, not an FAA requirement. Your instructor can help you choose margins that fit your experience.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf9-corrected",
        format: "numeric",
        conceptIds: ["runway-margin"],
        prompt: "The table gives 2,170 ft to clear 50 ft. With a 9 kt headwind (10% less for each 9 kt), what is the corrected distance, to the nearest foot?",
        given: [
          { label: "Table distance over 50 ft", value: "2,170 ft" },
          { label: "Headwind", value: "9 kt" },
          { label: "Data", value: "Example airplane only" },
        ],
        answer: 1953,
        tolerance: 5,
        unit: "ft",
        explanation: "10% of 2,170 is 217 ft. 2,170 − 217 = 1,953 ft.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "pf9-margin",
        format: "numeric",
        conceptIds: ["runway-margin"],
        prompt: "Your personal rule is to add 50% to the corrected chart distance. How much runway do you need for the 1,953 ft takeoff? Round to the nearest 10 ft.",
        given: [
          { label: "Corrected distance over 50 ft", value: "1,953 ft" },
          { label: "Personal margin", value: "Add 50%" },
        ],
        answer: 2930,
        tolerance: 10,
        unit: "ft",
        explanation: "1,953 × 1.5 = 2,929.5 ft, about 2,930 ft. The runway is 3,200 ft, so the takeoff fits your rule with about 270 ft to spare.",
        difficulty: 3,
      },
    },
    {
      type: "concept",
      id: "decision",
      title: "Step 3: the decision",
      body: [
        "When the numbers fit with your margin, you can go. When they do not, **change the plan** rather than hoping. The usual choices: **carry less** (fewer bags, a passenger on the next trip, or less fuel with a fuel stop), **wait for cooler air**, use a runway with a **headwind**, or go from an airport with a **longer runway**.",
        "Some days the answer is **no-go**. A takeoff that does not fit is not something skill can fix once the airplane is rolling.",
        "Write down your numbers. Under 14 CFR 91.103 you must know the runway lengths and the takeoff and landing distances for the flight, and having them on paper makes the decision clear.",
      ],
      callouts: [
        {
          kind: "safety",
          text: "Decide before you start the engine. During the takeoff roll it is hard to tell whether the airplane will make it, and by the time it is obvious there may be no runway left to stop.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf9-afternoon",
        format: "scenario",
        conceptIds: ["performance-go-no-go", "runway-margin"],
        scenario: `Your passenger asks to leave at 3 pm instead. Then it will be 38 °C at Eagle Lake with a calm wind. Rounding up to the 2,000 ft row and 40 °C column, the table gives 2,330 ft to clear 50 ft. With your 50% margin that is about 3,495 ft. The runway is 3,200 ft. ${EXAMPLE_NOTICE}`,
        prompt: "What should you do?",
        options: [
          { id: "change", text: "Keep the morning departure, or carry less and recheck, because the afternoon takeoff does not fit your margin" },
          {
            id: "go",
            text: "Go at 3 pm, because 2,330 ft still fits on a 3,200 ft runway",
            feedback: "It fits on paper, but not with your margin. The book number assumes a new airplane and a test pilot, and the afternoon also loses the headwind.",
          },
          {
            id: "rotate-early",
            text: "Go at 3 pm and pull the airplane off the ground early to save runway",
            feedback: "Lifting off below the proper speed risks a stall close to the ground and often makes the takeoff longer, not shorter.",
          },
        ],
        answer: "change",
        explanation:
          "At 3 pm the takeoff needs about 3,495 ft by your rule and the runway is only 3,200 ft. The fix is simple: leave in the morning as planned, when it fit with room to spare, or reduce the weight and work out the numbers again.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "pf9-p-landing-cg",
      format: "numeric",
      conceptIds: ["preflight-loading-check"],
      prompt: "The trip takes off at 2,430 lb with a total moment of 101,590 lb-in and burns 12 gal of fuel (arm 48 in). What is the landing CG? Round to one decimal place.",
      given: [
        { label: "Takeoff", value: "2,430 lb, 101,590 lb-in" },
        { label: "Fuel burned", value: "12 gal at 6 lb/gal, arm 48 in" },
      ],
      answer: 41.6,
      tolerance: 0.1,
      unit: "in aft of datum",
      explanation:
        "Fuel burned: 12 × 6 = 72 lb, moment 72 × 48 = 3,456 lb-in. Landing: 2,430 − 72 = 2,358 lb and 101,590 − 3,456 = 98,134 lb-in. CG = 98,134 ÷ 2,358 = 41.6 in.",
      difficulty: 2,
    },
    {
      id: "pf9-p-test-pilot",
      format: "multiple-choice",
      conceptIds: ["runway-margin"],
      prompt: "Why do careful pilots add a margin to the takeoff distance from the flight manual?",
      options: [
        { id: "new-airplane", text: "The figures come from a new airplane flown by a professional test pilot" },
        {
          id: "wrong-units",
          text: "The tables are usually printed in the wrong units",
          feedback: "The units are not the issue. The tables are accurate for the test airplane and pilot, not for every airplane and pilot.",
        },
        {
          id: "law",
          text: "A federal rule requires adding exactly 50%",
          feedback: "No FAA rule sets a 50% margin for these flights. It is a personal safety rule many pilots choose.",
        },
      ],
      answer: "new-airplane",
      explanation:
        "The FAA's handbook points out that performance figures are based on a brand new airplane flown by a professional test pilot. An older engine, worn tires, imperfect technique or a soft runway can all add distance, so a margin keeps you safe.",
      difficulty: 2,
    },
    {
      id: "pf9-p-just-fits",
      format: "true-false",
      conceptIds: ["runway-margin", "performance-go-no-go"],
      prompt: "If the chart's takeoff distance is even a few feet shorter than the runway, the takeoff is safe.",
      answer: false,
      explanation:
        "A takeoff that only just fits on paper leaves nothing for a real airplane and a real pilot. Compare with the distance over 50 ft, add a margin, and change the plan when it does not fit.",
      difficulty: 1,
    },
    {
      id: "pf9-p-fixes",
      format: "match",
      conceptIds: ["performance-go-no-go"],
      prompt: "Match each problem to a good fix.",
      pairs: [
        { id: "hot", term: "Takeoff too long on a hot afternoon", definition: "Wait for the cooler morning air" },
        { id: "heavy", term: "Over the maximum weight", definition: "Leave some baggage or fuel behind" },
        { id: "aft", term: "CG behind the aft limit", definition: "Move heavy items forward" },
        { id: "crosswind", term: "Crosswind too strong on the only runway", definition: "Use another airport with a runway into the wind" },
      ],
      explanation:
        "Each limit has its own fix. Heat is solved by time, weight by leaving things behind, balance by moving things, and wind by choosing a better runway. When no fix works, do not go.",
      difficulty: 2,
    },
    {
      id: "pf9-p-morning-da",
      format: "numeric",
      conceptIds: ["runway-margin", "density-altitude"],
      prompt: "At 7 am at Eagle Lake it is 15 °C and the pressure altitude is 1,080 ft. Using 120 ft per °C above standard, what is the density altitude?",
      given: [
        { label: "Pressure altitude", value: "1,080 ft" },
        { label: "Temperature", value: "15 °C" },
        { label: "Data", value: "Example, not live weather" },
      ],
      answer: 1340,
      tolerance: 100,
      unit: "ft",
      explanation:
        "Standard temperature at 1,080 ft is 15 − 2 × 1.08 ≈ 12.8 °C. The day is about 2.2 °C warmer, and 2.2 × 120 ≈ 260 ft. Density altitude ≈ 1,080 + 260 = 1,340 ft, much better than the 4,100 ft of a 38 °C afternoon.",
      difficulty: 2,
    },
    {
      id: "pf9-p-real-weights",
      format: "multiple-choice",
      conceptIds: ["preflight-loading-check"],
      prompt: "What is the best way to get the weights for your load sheet?",
      options: [
        { id: "actual", text: "Ask each person their weight and weigh the bags" },
        {
          id: "guess",
          text: "Guess by looking at your passengers",
          feedback: "Guesses are often too light, and on a load near the limits that error matters.",
        },
        {
          id: "last-time",
          text: "Reuse the numbers from a different trip last month",
          feedback: "People, bags and fuel change from trip to trip. Use this trip's real numbers.",
        },
      ],
      answer: "actual",
      explanation:
        "A load sheet is only as good as its numbers. Real weights for people and bags, and fuel checked in the tanks, give a CG and total weight you can trust.",
      difficulty: 1,
    },
  ],
};

export default lesson;
