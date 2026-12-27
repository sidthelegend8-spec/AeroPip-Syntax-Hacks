import { ACS_PRIVATE, PHAK, WBH, cfr14 } from "../../references";
import { EXAMPLE_NOTICE } from "@/lib/performance/example-airplane";

const lesson = {
  id: "why-weight-and-balance",
  subjectId: "performance",
  order: 1,
  title: "Why Weight and Balance Matter",
  summary: "See what too much weight, or weight in the wrong place, does to how an airplane flies.",
  objective:
    "Explain the two separate loading limits, weight and balance, and describe what happens when an airplane is overloaded, nose heavy or tail heavy.",
  estimatedMinutes: 9,
  concepts: [
    {
      id: "overweight-effects",
      label: "Effects of too much weight",
      description:
        "An overloaded airplane needs a higher takeoff speed and a longer takeoff run, climbs more slowly, stalls at a higher speed and needs a longer landing roll.",
    },
    {
      id: "cg-and-stability",
      label: "Center of gravity and stability",
      description:
        "The center of gravity (CG) is the point where the airplane would balance. Where it sits, front to back, decides how stable the airplane is and how much the elevator can do.",
    },
    {
      id: "forward-cg-effects",
      label: "CG too far forward",
      description:
        "A CG ahead of the forward limit makes the airplane nose heavy: higher stall speed, heavier elevator forces, and possibly not enough elevator to flare for landing.",
    },
    {
      id: "aft-cg-effects",
      label: "CG too far aft",
      description:
        "A CG behind the aft limit makes the airplane less stable, with very light control forces and stalls that can be violent and hard or impossible to recover from.",
    },
  ],
  references: [
    { ...PHAK, section: "Chapter 10: Weight and Balance (Effects of Weight; Balance, Stability, and Center of Gravity)" },
    { ...PHAK, section: "Chapter 11: Aircraft Performance (Takeoff Performance, Landing Performance)" },
    { ...WBH, section: "Chapter 1: Weight and Balance Control (Weight Control, Effects of Weight, Stability and Balance Control)" },
    cfr14("91.9", "Civil aircraft flight manual, marking, and placard requirements"),
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task F: Performance and Limitations" },
  ],
  steps: [
    {
      type: "concept",
      id: "two-limits",
      title: "Two limits, not one",
      body: [
        "Before every flight, a pilot checks two things about the load: how **heavy** the airplane is, and where that weight **sits**. These are two separate limits.",
        "**Weight** has a maximum. Every airplane has a **maximum weight** set by its manufacturer, and going over it overloads the wings, the landing gear and the engine's ability to climb.",
        "**Balance** is about one point. The **center of gravity (CG)** is the point where the airplane would balance if you could hang it from a single string. It must stay inside a range set by the manufacturer, not too far forward and not too far back.",
        "An airplane can be under its maximum weight and still be out of balance, for example with heavy bags packed far in the back. Both limits must be met at the same time.",
      ],
      callouts: [
        {
          kind: "example",
          title: "This course's example airplane",
          text: `AeroPip's example trainer is a made-up four-seat airplane with a maximum weight of 2,450 lb. You will load it, balance it and work out its takeoff distance in the lessons ahead. ${EXAMPLE_NOTICE}`,
        },
        {
          kind: "note",
          text: "Weight and CG limits are operating limitations. Under 14 CFR 91.9, nobody may fly an airplane without following the operating limitations in its approved flight manual, markings and placards.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf1-overweight-takeoff",
        format: "multiple-choice",
        conceptIds: ["overweight-effects"],
        prompt: "What happens to the takeoff when an airplane is loaded over its maximum weight?",
        options: [
          { id: "longer", text: "It needs a higher takeoff speed and a longer takeoff run" },
          {
            id: "shorter",
            text: "It lifts off sooner because the extra weight presses the tires down",
            feedback: "Pressing the tires down only adds friction. More weight needs more lift, so the airplane must go faster before it can fly.",
          },
          {
            id: "same",
            text: "Nothing changes on takeoff; weight only matters during the climb",
            feedback: "Weight affects every part of the flight, and the takeoff is usually where a pilot first notices poor performance.",
          },
        ],
        answer: "longer",
        explanation:
          "A heavier airplane needs more lift, so it must reach a higher speed before it can fly, and it speeds up more slowly. Both make the takeoff run longer. The FAA lists a higher takeoff speed and a longer takeoff run as the first effects of overloading.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "too-heavy",
      title: "What too much weight does",
      body: [
        "Extra weight makes an airplane worse at almost everything. The FAA lists the main effects of overloading: a **higher takeoff speed** and **longer takeoff run**, a **slower climb** at a shallower angle, a **lower maximum altitude**, **shorter range**, a slower cruise, a **higher stall speed**, a **faster approach and landing**, and a **longer landing roll**.",
        "The numbers grow faster than you might expect. The FAA's *Pilot's Handbook of Aeronautical Knowledge* says a **10 percent** increase in takeoff weight causes **at least a 21 percent** increase in takeoff distance. At landing, 10 percent more weight means about 10 percent more landing distance.",
        "Overweight is also a structural problem. The wings and landing gear are built for loads up to the maximum weight, and a bumpy landing or strong turbulence in an overloaded airplane can push them past what they were designed for.",
      ],
      callouts: [
        {
          kind: "safety",
          text: "Extra weight takes away the margin you need when something goes wrong. If the engine fails on takeoff or ice forms on the wings, it is far too late to make the airplane lighter.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf1-weight-distance",
        format: "numeric",
        conceptIds: ["overweight-effects"],
        prompt:
          "An airplane needs 1,000 ft to take off at its normal weight. Using the FAA's guideline that 10 percent more weight means at least 21 percent more takeoff distance, what is the least distance it needs when it is 10 percent heavier?",
        given: [
          { label: "Normal takeoff distance", value: "1,000 ft" },
          { label: "Extra weight", value: "10 percent" },
        ],
        answer: 1210,
        tolerance: 10,
        unit: "ft",
        explanation:
          "21 percent of 1,000 ft is 210 ft, so the takeoff needs at least 1,000 + 210 = 1,210 ft. A small increase in weight brings a much bigger increase in distance, because the airplane must reach a higher speed while it speeds up more slowly.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "balance-point",
      title: "The balance point",
      body: [
        "Think of a seesaw. Where you put each person changes where the board balances. In an airplane, every person, bag and gallon of fuel moves the **CG** a little, forward or back, depending on where it is loaded.",
        "Most airplanes are designed to be slightly **nose heavy**. The CG sits a little ahead of the point where the wing's lift acts, and the horizontal tail pushes down gently to hold the nose up. This arrangement makes the airplane **stable** in pitch: after a gust pitches the nose up or down, it tends to settle back on its own.",
        "The CG limits keep that balance working. Inside the limits, the airplane is stable enough to fly comfortably and the elevator has enough power to control it at every speed.",
      ],
      callouts: [
        {
          kind: "simplified",
          text: "Real stability depends on more than the CG, such as the size of the tail and the speed. For loading, the rule is simple: keep the CG inside the range in the flight manual.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf1-balance-separate",
        format: "true-false",
        conceptIds: ["cg-and-stability"],
        prompt: "If an airplane's total weight is under its maximum weight, its CG must be inside the allowed range.",
        answer: false,
        explanation:
          "Weight and balance are two separate limits. A light airplane with heavy bags packed far in the back can be well under its maximum weight with its CG behind the aft limit. You must check both.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "nose-heavy",
      title: "CG too far forward",
      body: [
        "When the CG is **ahead of the forward limit**, the airplane is too nose heavy. The tail must push down harder to hold the nose up, and the wing has to make extra lift to carry that extra downforce.",
        "That brings a **higher stall speed**, **heavier elevator forces**, slightly poorer performance, and extra load on the nosewheel. The worst problem comes at landing: with the CG far forward, even full back elevator may not raise the nose enough to **flare** (raise the nose just before touchdown), so the airplane can land hard on its nosewheel.",
        "This is why manufacturers set the forward limit with landing in mind. It marks the most forward CG at which the elevator still has enough power at low speed.",
      ],
    },
    {
      type: "question",
      question: {
        id: "pf1-forward-stall",
        format: "multiple-choice",
        conceptIds: ["forward-cg-effects"],
        prompt: "Compared with a CG in the middle of the range, what does a CG ahead of the forward limit do to the stall speed?",
        options: [
          { id: "higher", text: "It raises the stall speed" },
          {
            id: "lower",
            text: "It lowers the stall speed",
            feedback: "A forward CG makes the tail push down harder, so the wing must carry extra load and stalls at a higher speed, not a lower one.",
          },
          {
            id: "no-change",
            text: "It has no effect on the stall speed",
            feedback: "The CG changes how hard the tail must push down, which changes the load on the wing and so the stall speed.",
          },
        ],
        answer: "higher",
        explanation:
          "With the CG far forward, the tail pushes down harder to keep the nose up. The wing must make extra lift to carry that downforce as well as the weight, so it reaches its stall at a higher speed.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "tail-heavy",
      title: "CG too far aft",
      body: [
        "When the CG is **behind the aft limit**, the airplane is tail heavy, and this is the more dangerous of the two. The airplane becomes **less stable**: after a gust or a turn it no longer settles back, and it may keep pitching further on its own.",
        "Control forces become **very light**, so it is easy to pull too hard and overstress the airplane without meaning to. Stalls can be **violent**, and because the elevator has less leverage to push the nose down, recovering from a stall or a spin can be **hard or impossible**.",
        "Tail-heavy loads usually come from heavy bags in the back, or heavy people in the rear seats with a light pilot up front. Moving heavy items forward, or leaving some behind, fixes the problem before the flight.",
      ],
      callouts: [
        {
          kind: "safety",
          text: "Never fly with the CG behind the aft limit, even on a short flight. An airplane that cannot recover from a stall gives you no second chance.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf1-effects-match",
        format: "match",
        conceptIds: ["forward-cg-effects", "aft-cg-effects", "overweight-effects"],
        prompt: "Match each loading problem to what it does to the airplane.",
        pairs: [
          { id: "forward", term: "CG ahead of the forward limit", definition: "Heavy elevator forces and trouble raising the nose to flare" },
          { id: "aft", term: "CG behind the aft limit", definition: "Less stable, with stalls that may be impossible to recover from" },
          { id: "heavy", term: "Over the maximum weight", definition: "Longer takeoff run and a slower climb" },
        ],
        explanation:
          "A nose-heavy load makes the elevator work hard and can leave too little of it to flare. A tail-heavy load makes the airplane unstable and stalls dangerous. Too much weight hurts performance everywhere, starting with a longer takeoff and a weaker climb.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "pf1-camping-gear",
        format: "scenario",
        conceptIds: ["aft-cg-effects", "cg-and-stability"],
        scenario:
          "You are planning a weekend trip with three friends in a four-seat trainer. You plan to put all the heavy camping gear in the baggage area behind the rear seats. You have checked that the total weight is under the maximum.",
        prompt: "What should you check next?",
        options: [
          {
            id: "check-cg",
            text: "Work out the CG, because the heavy gear far in the back could put it behind the aft limit",
          },
          {
            id: "nothing",
            text: "Nothing more, because being under the maximum weight means the load is safe",
            feedback: "Being under the maximum weight is only half the check. The CG must also be inside its limits.",
          },
          {
            id: "fuel-only",
            text: "Only the fuel, because the baggage area does not affect the balance",
            feedback: "Everything you load moves the CG, and heavy items far from the middle of the airplane move it the most.",
          },
        ],
        answer: "check-cg",
        explanation:
          "Heavy items far behind the seats pull the CG aft, and a full cabin plus a full baggage area is a classic way to end up tail heavy. Work out the CG before you go. If it is too far aft, move weight forward or leave some gear behind.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "pf1-p-cg-definition",
      format: "multiple-choice",
      conceptIds: ["cg-and-stability"],
      prompt: "What is an airplane's center of gravity?",
      options: [
        { id: "balance", text: "The point where the airplane would balance if hung from it" },
        {
          id: "lift",
          text: "The point on the wing where all the lift acts",
          feedback: "That is the center of lift. The CG is about where the weight is, not where the lift is.",
        },
        {
          id: "middle",
          text: "The exact middle of the airplane, halfway from nose to tail",
          feedback: "The CG moves as you load people, bags and fuel, so it is rarely the exact middle of the airplane.",
        },
      ],
      answer: "balance",
      explanation:
        "The CG is the balance point: the place where the airplane's whole weight can be thought of as acting. It moves forward or back as you add or remove weight.",
      difficulty: 1,
    },
    {
      id: "pf1-p-aft-stability",
      format: "true-false",
      conceptIds: ["aft-cg-effects"],
      prompt: "Moving the CG further aft makes an airplane more stable in pitch.",
      answer: false,
      explanation:
        "Moving the CG aft makes the airplane less stable. Behind the aft limit it may not settle back after a gust, its controls feel very light, and stall recovery can become impossible.",
      difficulty: 1,
    },
    {
      id: "pf1-p-flare",
      format: "scenario",
      conceptIds: ["forward-cg-effects"],
      scenario:
        "On a landing, the pilot pulls the control wheel fully back to flare, but the nose barely rises and the airplane lands hard on its nosewheel. The flight had two heavy people up front and nothing in the back.",
      prompt: "Which loading problem best explains this?",
      options: [
        { id: "forward", text: "The CG was ahead of the forward limit" },
        {
          id: "aft",
          text: "The CG was behind the aft limit",
          feedback: "A tail-heavy airplane raises its nose too easily. A nose that will not come up points to a CG that is too far forward.",
        },
        {
          id: "light",
          text: "The airplane was too light to flare",
          feedback: "Being light does not stop the nose from rising. Balance, not low weight, is what limits the elevator here.",
        },
      ],
      answer: "forward",
      explanation:
        "With the CG far forward, the elevator may not have enough power at low speed to raise the nose for the flare. That is exactly the problem the forward CG limit is set to prevent.",
      difficulty: 2,
    },
    {
      id: "pf1-p-heavy-list",
      format: "multiple-choice",
      conceptIds: ["overweight-effects"],
      prompt: "Which list shows only effects of flying an overloaded airplane?",
      options: [
        { id: "slow-climb", text: "Higher stall speed, slower climb, longer landing roll" },
        {
          id: "fast-climb",
          text: "Higher stall speed, faster climb, shorter landing roll",
          feedback: "Extra weight slows the climb and lengthens the landing roll.",
        },
        {
          id: "long-range",
          text: "Lower stall speed, longer range, shorter takeoff run",
          feedback: "Each of these is the opposite of what extra weight does.",
        },
      ],
      answer: "slow-climb",
      explanation:
        "Overloading raises the stall speed, slows the climb, shortens the range and lengthens both the takeoff run and the landing roll. It makes nearly every part of the flight worse.",
      difficulty: 1,
    },
    {
      id: "pf1-p-landing-weight",
      format: "numeric",
      conceptIds: ["overweight-effects"],
      prompt:
        "An airplane needs 1,300 ft to land at its normal weight. Using the FAA's guideline that 10 percent more landing weight means about 10 percent more landing distance, about how far will it need when it is 10 percent heavier?",
      given: [
        { label: "Normal landing distance", value: "1,300 ft" },
        { label: "Extra weight", value: "10 percent" },
      ],
      answer: 1430,
      tolerance: 10,
      unit: "ft",
      explanation:
        "10 percent of 1,300 ft is 130 ft, so the landing needs about 1,300 + 130 = 1,430 ft. A heavier airplane lands faster and has more to stop, so it rolls further.",
      difficulty: 2,
    },
    {
      id: "pf1-p-tail-down",
      format: "multiple-choice",
      conceptIds: ["cg-and-stability"],
      prompt: "Most airplanes are built so the horizontal tail pushes down slightly in normal flight. Why?",
      options: [
        { id: "stable", text: "The CG sits ahead of the wing's lift, and the tail's downforce balances it, which keeps the airplane stable" },
        {
          id: "speed",
          text: "Pushing down makes the airplane faster, because downforce reduces drag",
          feedback: "Downforce from the tail actually adds a little drag. It is there for balance and stability, not speed.",
        },
        {
          id: "landing",
          text: "It only matters on landing, to hold the nosewheel off the runway",
          feedback: "The tail balances the airplane through the whole flight, not just during landing.",
        },
      ],
      answer: "stable",
      explanation:
        "A slightly nose-heavy design, balanced by a small downforce from the tail, is stable: if a gust pitches the nose, the airplane tends to return to where it was. The CG limits keep this balance working.",
      difficulty: 3,
    },
  ],
};

export default lesson;
