import { ACS_PRIVATE, PHAK, cfr14 } from "../../references";
import { EXAMPLE_NOTICE } from "@/lib/performance/example-airplane";

// The example trainer's climb and cruise tables, used only in this course.
const CLIMB_TABLE =
  "Time, fuel and distance to climb from sea level at 2,450 lb, standard temperature, at Vy: to 2,000 ft, 3 min, 0.6 gal, 4 NM. To 4,000 ft, 6 min, 1.2 gal, 8 NM. To 6,000 ft, 10 min, 2.0 gal, 13 NM. To 8,000 ft, 14 min, 2.8 gal, 19 NM. Add 1.1 gal for start, taxi and takeoff.";
const CRUISE_TABLE =
  "Cruise at 6,000 ft, standard temperature, mixture leaned: 2,500 RPM, 71% power, 115 KTAS, 8.4 GPH. 2,400 RPM, 63%, 110 KTAS, 7.5 GPH. 2,300 RPM, 55%, 103 KTAS, 6.6 GPH. 2,200 RPM, 49%, 96 KTAS, 6.0 GPH.";

const lesson = {
  id: "climb-cruise-range",
  subjectId: "performance",
  order: 8,
  title: "Climb, Cruise and Range",
  summary: "Pick the right climb speed, read climb and cruise tables, and work out how long and how far the fuel will last.",
  objective:
    "Explain Vx and Vy, read time, fuel and distance to climb, choose a cruise power setting from a cruise table, and work out endurance and range with a fuel reserve.",
  estimatedMinutes: 12,
  concepts: [
    {
      id: "climb-speeds",
      label: "Climb speeds",
      description:
        "Vx, the best angle of climb speed, gives the most height for the distance flown. Vy, the best rate of climb speed, gives the most height for the time spent.",
    },
    {
      id: "climb-tables",
      label: "Climb tables",
      description:
        "A climb table gives the time, fuel and distance to climb from sea level to each altitude. For a field above sea level, subtract the field's values from the cruise altitude's values.",
    },
    {
      id: "cruise-tables",
      label: "Cruise tables",
      description:
        "A cruise table lists power settings with the true airspeed and fuel flow each one gives. More power means more speed and much more fuel.",
    },
    {
      id: "range-endurance",
      label: "Range and endurance",
      description:
        "Endurance is how long the fuel lasts: usable fuel divided by fuel flow. Range is how far: endurance times groundspeed. Both must leave the required reserve.",
    },
  ],
  references: [
    { ...PHAK, section: "Chapter 11: Aircraft Performance (Climb Performance; Range Performance; Ceiling; Climb and Cruise Charts)" },
    { ...PHAK, section: "Chapter 8: Flight Instruments (V-speeds: Vx and Vy)" },
    cfr14("91.151", "Fuel requirements for flight in VFR conditions"),
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task F: Performance and Limitations" },
  ],
  steps: [
    {
      type: "concept",
      id: "climb-speeds",
      title: "Vx and Vy",
      body: [
        "After takeoff, the climb speed you fly decides how you climb. Two speeds matter most.",
        "**Vx**, the **best angle of climb** speed, gives the **most height for the distance** flown over the ground. Use it to clear an obstacle close to the runway, such as trees or power lines.",
        "**Vy**, the **best rate of climb** speed, gives the **most height for the time** spent. Use it for a normal climb to cruise altitude. Vy is faster than Vx. Many pilots then switch to a slightly faster **cruise climb**, which gives a better view ahead and keeps the engine cooler.",
        "Climb performance shrinks as you go up, because the air thins. Vx gets a little faster and Vy a little slower with altitude, until they meet at the **absolute ceiling**, where the airplane cannot climb at all. The **service ceiling** is where the best climb rate has dropped to 100 ft per minute.",
      ],
      callouts: [
        {
          kind: "example",
          text: `The example trainer's Vx is 62 KIAS and its Vy is 74 KIAS at sea level. ${EXAMPLE_NOTICE}`,
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf8-climb-terms",
        format: "match",
        conceptIds: ["climb-speeds"],
        prompt: "Match each term to its meaning.",
        pairs: [
          { id: "vx", term: "Vx", definition: "The most height for the distance flown over the ground" },
          { id: "vy", term: "Vy", definition: "The most height for the time spent climbing" },
          { id: "cruise-climb", term: "Cruise climb", definition: "A faster, shallower climb with a better view and a cooler engine" },
          { id: "service", term: "Service ceiling", definition: "Where the best climb rate has dropped to 100 ft per minute" },
        ],
        explanation:
          "Vx is for clearing obstacles, Vy is for reaching altitude quickly, and a cruise climb trades some climb for speed, visibility and engine cooling. The service ceiling marks where climb performance has almost run out.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "climb-table",
      title: "Time, fuel and distance to climb",
      body: [
        "A climb table tells you how long a climb takes, how much fuel it burns and how far you travel while climbing. Climbs burn fuel fast, so this matters for fuel planning.",
        "The table counts from **sea level**. If the airport is higher, **subtract** the values for the field's altitude from the values for your cruise altitude. Many tables also add a fixed amount of fuel for start, taxi and takeoff.",
        "Like takeoff tables, climb tables assume stated conditions. A hot day or a heavy airplane means a slower climb than the table shows.",
      ],
      callouts: [
        { kind: "example", title: "The example trainer's climb table", text: `${CLIMB_TABLE} ${EXAMPLE_NOTICE}` },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf8-climb-fuel",
        format: "numeric",
        conceptIds: ["climb-tables"],
        prompt: "You take off from fictional Dunmore Regional, close to 2,000 ft, and climb to 6,000 ft. Using the example climb table, how much fuel does the climb itself burn?",
        given: [
          { label: "To 2,000 ft from sea level", value: "3 min, 0.6 gal, 4 NM" },
          { label: "To 6,000 ft from sea level", value: "10 min, 2.0 gal, 13 NM" },
          { label: "Data", value: "Example airplane only" },
        ],
        answer: 1.4,
        tolerance: 0.1,
        unit: "gal",
        explanation:
          "Subtract the field's values from the cruise altitude's: 2.0 − 0.6 = 1.4 gal. The climb also takes 10 − 3 = 7 min and covers 13 − 4 = 9 NM. Add the 1.1 gal for start, taxi and takeoff to your plan separately.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "pf8-climb-higher",
        format: "multiple-choice",
        conceptIds: ["climb-tables", "climb-speeds"],
        prompt: "In the example climb table, the first 2,000 ft takes 3 minutes but the climb from 6,000 to 8,000 ft takes 4. Why?",
        options: [
          { id: "thin-air", text: "The air is thinner higher up, so the airplane climbs more slowly" },
          {
            id: "heavier",
            text: "The airplane gets heavier as it climbs",
            feedback: "It actually gets a little lighter as it burns fuel. Thinner air is what slows the climb.",
          },
          {
            id: "error",
            text: "It is a mistake; every 2,000 ft should take the same time",
            feedback: "Climb rate falls steadily with altitude, so each block of 2,000 ft takes a little longer than the last.",
          },
        ],
        answer: "thin-air",
        explanation:
          "As the air thins, the engine makes less power and the airplane has less spare power to climb with. The climb rate keeps falling until it reaches zero at the absolute ceiling.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "cruise-table",
      title: "Reading a cruise table",
      body: [
        "A cruise table lists **power settings**, often as engine RPM and percent of full power, with the **true airspeed** and **fuel flow** each one gives at a stated altitude and temperature.",
        "More power buys more speed, but fuel flow rises faster than speed does. In the example trainer, going from 2,200 to 2,500 RPM gains 19 kt but burns 2.4 more gallons per hour.",
        "Cruise numbers assume the mixture is **leaned** as the flight manual says. A rich mixture burns more fuel than the table shows.",
      ],
      callouts: [
        { kind: "example", title: "The example trainer's cruise table", text: `${CRUISE_TABLE} ${EXAMPLE_NOTICE}` },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf8-cruise-fuel",
        format: "numeric",
        conceptIds: ["cruise-tables"],
        prompt: "You cruise the example trainer for 2 hours at 6,000 ft and 2,500 RPM. Using the cruise table, how much fuel does the cruise burn?",
        given: [
          { label: "2,500 RPM at 6,000 ft", value: "71% power, 115 KTAS, 8.4 GPH" },
          { label: "Time", value: "2 hours" },
          { label: "Data", value: "Example airplane only" },
        ],
        answer: 16.8,
        tolerance: 0.2,
        unit: "gal",
        explanation: "Fuel = fuel flow × time = 8.4 GPH × 2 h = 16.8 gal. At 2,200 RPM the same 2 hours would burn only 12 gal, though you would cover less distance.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "range-endurance",
      title: "Endurance and range",
      body: [
        "**Endurance** is how long the fuel lasts: **endurance = usable fuel ÷ fuel flow**. **Range** is how far you can go: **range = endurance × groundspeed**. A headwind cuts range, but not endurance.",
        "Always keep a **reserve**. For VFR flights in an airplane, 14 CFR 91.151 requires enough fuel to reach the first point of intended landing plus **30 minutes** by day or **45 minutes** at night, at normal cruise. Take the reserve off before you work out how far you can go.",
        "Lower power settings stretch both. The FAA's handbook explains that the **longest range** comes at the speed that gives the most distance per gallon, and the **longest endurance** comes at an even slower speed, the one that needs the least power to stay level. Pilots use endurance when they must wait, for example circling while fog clears.",
      ],
      callouts: [
        {
          kind: "example",
          text: `50 gal usable at 2,400 RPM (7.5 GPH): endurance = 50 ÷ 7.5 ≈ 6.7 h. The 30 minute day reserve is 0.5 × 7.5 = 3.75 gal, leaving about 6.2 h of flying before the reserve. ${EXAMPLE_NOTICE}`,
        },
        {
          kind: "simplified",
          text: "These sums ignore the extra fuel burned in the climb and for taxi. A full fuel plan, like the one in the Navigation course, adds them in.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "pf8-endurance",
        format: "numeric",
        conceptIds: ["range-endurance", "cruise-tables"],
        prompt: "The example trainer has 40 gal of usable fuel and cruises at 7.5 GPH. On a day VFR flight, how many hours can it fly before it dips into the 30 minute reserve? Round to one decimal place.",
        given: [
          { label: "Usable fuel", value: "40 gal" },
          { label: "Fuel flow", value: "7.5 GPH" },
          { label: "Reserve", value: "30 minutes (day VFR)" },
        ],
        answer: 4.8,
        tolerance: 0.1,
        unit: "hours",
        explanation: "Total endurance = 40 ÷ 7.5 ≈ 5.33 h. Take off the 0.5 h reserve: 5.33 − 0.5 ≈ 4.8 h of flying before the reserve.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "pf8-holding",
        format: "scenario",
        conceptIds: ["range-endurance"],
        scenario:
          "You arrive over fictional Lakeport International and the tower says the runways are closed for about 40 minutes while a disabled airplane is moved. You have enough fuel to wait, but you want to use as little as possible.",
        prompt: "How should you fly while you wait?",
        options: [
          { id: "endurance", text: "Slow down to a low power setting, close to the maximum endurance speed" },
          {
            id: "fast",
            text: "Keep cruising at high power so you can get back quickly",
            feedback: "High power burns the most fuel per hour. While waiting, time aloft matters, not speed.",
          },
          {
            id: "climb",
            text: "Climb as high as possible to get above the traffic",
            feedback: "Climbing burns fuel fast and does nothing to help you wait. Slow, level flight uses the least.",
          },
        ],
        answer: "endurance",
        explanation:
          "When you need to stay up as long as possible, fly slowly at the setting that needs the least power, near the maximum endurance speed. It burns the fewest gallons per hour.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "pf8-p-vy",
      format: "multiple-choice",
      conceptIds: ["climb-speeds"],
      prompt: "There are no obstacles after takeoff, and you want to reach cruise altitude in the least time. Which speed should you climb at?",
      options: [
        { id: "vy", text: "Vy, the best rate of climb speed" },
        {
          id: "vx",
          text: "Vx, the best angle of climb speed",
          feedback: "Vx gives the steepest climb for clearing obstacles, but Vy gains height fastest per minute.",
        },
        {
          id: "stall",
          text: "Just above the stall speed",
          feedback: "Climbing just above the stall is slow and dangerous. Use the published climb speeds.",
        },
      ],
      answer: "vy",
      explanation: "Vy gives the most altitude for the time spent, so it is the speed for a normal climb with nothing to clear.",
      difficulty: 1,
    },
    {
      id: "pf8-p-climb-time",
      format: "numeric",
      conceptIds: ["climb-tables"],
      prompt: "Using the example climb table, how long does it take to climb from 4,000 ft to 8,000 ft?",
      given: [
        { label: "To 4,000 ft from sea level", value: "6 min, 1.2 gal, 8 NM" },
        { label: "To 8,000 ft from sea level", value: "14 min, 2.8 gal, 19 NM" },
        { label: "Data", value: "Example airplane only" },
      ],
      answer: 8,
      tolerance: 0.5,
      unit: "min",
      explanation: "Subtract: 14 − 6 = 8 minutes. The same climb burns 2.8 − 1.2 = 1.6 gal and covers 19 − 8 = 11 NM.",
      difficulty: 2,
    },
    {
      id: "pf8-p-more-power",
      format: "true-false",
      conceptIds: ["cruise-tables"],
      prompt: "At the same altitude, a higher power setting gives a higher true airspeed and a higher fuel flow.",
      answer: true,
      explanation:
        "More power means more speed and more fuel per hour. In the example trainer, 2,500 RPM gives 115 KTAS at 8.4 GPH, while 2,200 RPM gives 96 KTAS at 6.0 GPH.",
      difficulty: 1,
    },
    {
      id: "pf8-p-range",
      format: "numeric",
      conceptIds: ["range-endurance"],
      prompt: "The example trainer has 36 gal of usable fuel above its reserve. It cruises at 2,300 RPM (103 KTAS, 6.6 GPH) into a 10 kt headwind. How far can it fly before reaching the reserve? Round to the nearest 5 NM.",
      given: [
        { label: "Fuel above reserve", value: "36 gal" },
        { label: "Cruise", value: "103 KTAS at 6.6 GPH" },
        { label: "Headwind", value: "10 kt" },
      ],
      answer: 505,
      tolerance: 10,
      unit: "NM",
      explanation:
        "Endurance = 36 ÷ 6.6 ≈ 5.45 h. Groundspeed = 103 − 10 = 93 kt. Range = 5.45 × 93 ≈ 507 NM, about 505 NM. With no wind it would be about 562 NM.",
      difficulty: 3,
    },
    {
      id: "pf8-p-best-range",
      format: "multiple-choice",
      conceptIds: ["cruise-tables", "range-endurance"],
      prompt: "Using the example cruise table, which setting flies the most nautical miles per gallon with no wind?",
      options: [
        { id: "rpm-2200", text: "2,200 RPM: 96 KTAS at 6.0 GPH" },
        {
          id: "rpm-2500",
          text: "2,500 RPM: 115 KTAS at 8.4 GPH",
          feedback: "115 ÷ 8.4 is only about 13.7 NM per gallon. The extra speed costs a lot of fuel.",
        },
        {
          id: "rpm-2400",
          text: "2,400 RPM: 110 KTAS at 7.5 GPH",
          feedback: "110 ÷ 7.5 is about 14.7 NM per gallon, better than 2,500 RPM but not the best.",
        },
      ],
      answer: "rpm-2200",
      explanation:
        "Divide speed by fuel flow: 2,200 RPM gives 96 ÷ 6.0 = 16.0 NM per gallon, the most of the four. Lower power usually stretches the range, at the cost of a slower trip.",
      difficulty: 2,
    },
    {
      id: "pf8-p-service-ceiling",
      format: "multiple-choice",
      conceptIds: ["climb-speeds"],
      prompt: "What is an airplane's service ceiling?",
      options: [
        { id: "hundred", text: "The altitude where its best climb rate has dropped to 100 ft per minute" },
        {
          id: "zero",
          text: "The altitude where it cannot climb at all",
          feedback: "That is the absolute ceiling. The service ceiling is a little lower, where 100 ft per minute is still possible.",
        },
        {
          id: "legal",
          text: "The highest altitude a pilot is allowed to fly without oxygen",
          feedback: "Oxygen rules are separate. The service ceiling is about the airplane's climb performance.",
        },
      ],
      answer: "hundred",
      explanation:
        "The service ceiling is where the airplane can still climb, but only at 100 ft per minute. Above it, climb performance runs out until it reaches zero at the absolute ceiling.",
      difficulty: 2,
    },
  ],
};

export default lesson;
