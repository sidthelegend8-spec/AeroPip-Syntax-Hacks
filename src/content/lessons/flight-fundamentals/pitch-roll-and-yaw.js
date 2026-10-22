import { AFH, PHAK } from "../../references";

const lesson = {
  id: "pitch-roll-and-yaw",
  subjectId: "flight-fundamentals",
  order: 6,
  title: "Pitch, Roll, and Yaw",
  summary: "See how pitch, bank and rudder work together, and learn what makes a turn coordinated.",
  objective:
    "Explain how pitch changes angle of attack and airspeed, how banking turns the airplane, why adverse yaw happens, and how rudder and the inclinometer ball keep a turn coordinated.",
  estimatedMinutes: 9,
  concepts: [
    {
      id: "pitch-control",
      label: "Controlling pitch",
      description:
        "Pitch attitude sets the angle of attack, and together with power it decides airspeed and whether the airplane climbs or descends.",
    },
    {
      id: "roll-and-bank",
      label: "Rolling into a bank",
      description: "Banking tilts the lift so that its horizontal component pulls the airplane around the turn.",
    },
    {
      id: "adverse-yaw",
      label: "Adverse yaw",
      description: "The rising wing's extra induced drag yaws the nose away from the turn when the ailerons are used.",
    },
    {
      id: "coordinated-flight",
      label: "Coordinated flight",
      description:
        "Using rudder with aileron so the nose follows the flight path, shown by a centered inclinometer ball.",
    },
  ],
  references: [
    { ...PHAK, section: "Chapter 5: Aerodynamics of Flight" },
    { ...PHAK, section: "Chapter 6: Flight Controls" },
    { ...PHAK, section: "Chapter 8: Flight Instruments" },
    { ...AFH, section: "Chapter 3: Basic Flight Maneuvers" },
  ],
  steps: [
    {
      type: "concept",
      id: "pitch-sets-aoa",
      title: "Pitch sets the angle of attack",
      body: [
        "When you move the elevator, you change the airplane's **pitch attitude**: where the nose points compared with the horizon. Raising the nose increases the **angle of attack**; lowering it decreases the angle of attack.",
        "Pitch and **power** work as a team. With the power left unchanged, raising the nose makes the airplane start to climb and **slow down**. Lowering the nose makes it descend and **speed up**. To climb at a steady airspeed, you add power and raise the nose together.",
      ],
      visual: {
        name: "attitude-indicator",
        props: { pitch: 5, bank: 0 },
        alt: "Attitude indicator showing the nose about 5 degrees above the horizon with the wings level.",
      },
      callouts: [
        {
          kind: "example",
          title: "Like riding a bike",
          text: "Pedal with the same effort and your bike slows on the way up a hill and speeds up on the way down. An airplane with the power left alone behaves the same way when you raise or lower the nose.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff6-raise-nose-airspeed",
        format: "multiple-choice",
        conceptIds: ["pitch-control"],
        prompt: "In level flight, a pilot raises the nose a few degrees but leaves the power alone. What happens to the airspeed?",
        options: [
          { id: "decreases", text: "It decreases" },
          {
            id: "increases",
            text: "It increases",
            feedback: "Airspeed rises when the nose is lowered. Raising it trades speed for height.",
          },
          {
            id: "same",
            text: "It stays the same",
            feedback: "Without extra power, the climb is paid for with airspeed, so the airplane slows down.",
          },
        ],
        answer: "decreases",
        explanation:
          "Raising the nose increases the angle of attack and starts a climb. Without more power, the airplane slows down, much like a bike going uphill.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "bank-tilts-lift",
      title: "Banking tilts the lift",
      body: [
        "An airplane turns by **banking**. The ailerons roll it to one side, and the lift from the wings tilts with it.",
        "Tilted lift has two parts. The **vertical component** still holds the airplane up. The **horizontal component** points toward the inside of the turn and pulls the airplane around. It is this sideways part of lift, not the rudder, that turns the airplane.",
        "Because some lift now points sideways, less is left to hold the airplane up. To turn without losing altitude, the pilot adds a little **back pressure**, raising the angle of attack to make more total lift.",
      ],
      visual: {
        name: "bank-diagram",
        props: { bank: 30, showComponents: true },
        alt: "Rear view of the airplane in a 30 degree bank, with total lift split into a vertical component and a horizontal component pointing into the turn.",
      },
      callouts: [
        {
          kind: "simplified",
          text: "Real turns also involve load factor and rate of turn, which change with bank angle and airspeed. Here we focus on the core idea: tilt the lift and the airplane turns.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff6-rudder-turns-tf",
        format: "true-false",
        conceptIds: ["roll-and-bank"],
        prompt: "In a normal turn, the rudder is what pulls the airplane around the turn.",
        answer: false,
        explanation:
          "False. The horizontal component of lift turns the airplane. The rudder's job is to keep the turn coordinated so the nose follows the flight path.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "adverse-yaw-explained",
      title: "Adverse yaw",
      body: [
        "Roll into a right turn and the left aileron goes **down**, adding lift so the left wing rises. But extra lift always comes with extra **induced drag**, so the rising wing is held back a little more than the lowering wing.",
        "That extra drag pulls the nose the wrong way, **away from the turn**. Roll right with aileron alone and the nose briefly yaws left. This is **adverse yaw**, and it is strongest at slow speeds and with large aileron movements.",
      ],
      visual: {
        name: "aircraft-top",
        props: { deflect: "roll-right", showLabels: true },
        alt: "Top view of the trainer starting a right roll, with the left aileron lowered and the right aileron raised.",
      },
      callouts: [
        {
          kind: "simplified",
          text: "Designers reduce adverse yaw with tricks such as ailerons that travel farther up than down. Even so, nearly every airplane needs some rudder when rolling into a turn.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff6-adverse-yaw-direction",
        format: "multiple-choice",
        conceptIds: ["adverse-yaw"],
        prompt: "A pilot rolls into a left turn using only the ailerons. Which way does adverse yaw swing the nose?",
        options: [
          { id: "right", text: "To the right, away from the turn" },
          {
            id: "left",
            text: "To the left, into the turn",
            feedback: "Adverse yaw works against the turn. The rising right wing has more drag, which pulls the nose to the right.",
          },
          {
            id: "none",
            text: "Nowhere, because ailerons only affect roll",
            feedback: "Ailerons also change the drag on each wing, and that difference yaws the nose.",
          },
        ],
        answer: "right",
        explanation:
          "In a left roll, the right aileron goes down and the right wing rises. Its extra lift brings extra induced drag, which pulls the nose to the right, away from the turn.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "coordinated-turns",
      title: "Coordinated flight",
      body: [
        "To cancel adverse yaw, apply **rudder in the same direction as the aileron**: right aileron with right rudder, left aileron with left rudder. When aileron and rudder are balanced, the nose points along the flight path. This is **coordinated flight**.",
        "The **inclinometer** shows how well you are doing. It is a ball in a curved, fluid-filled tube at the bottom of the turn coordinator. A **centered** ball means coordinated flight. If the ball moves off center, press the rudder pedal on the side the ball has moved. Pilots call this **stepping on the ball**.",
      ],
      visual: {
        name: "turn-coordinator",
        props: { turnRate: 1, ball: 0 },
        alt: "Turn coordinator showing a standard-rate right turn with the inclinometer ball centered.",
      },
      callouts: [
        {
          kind: "example",
          title: "The coffee cup test",
          text: "When a car takes a corner, a cup on the dashboard slides toward the outside. In a coordinated airplane turn, the same cup would stay put, pressed straight down into its holder. The inclinometer ball behaves just like that cup.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff6-order-coordinated-turn",
        format: "order",
        conceptIds: ["coordinated-flight", "roll-and-bank"],
        prompt: "Put the steps for entering a coordinated level turn in order.",
        items: [
          { id: "clear", text: "Look outside to clear the area, especially in the direction of the turn" },
          { id: "roll-in", text: "Apply aileron and rudder together in the direction of the turn" },
          { id: "back-pressure", text: "Add slight back pressure as the bank increases to hold altitude" },
          { id: "neutralize", text: "Neutralize the ailerons and rudder at the desired bank, holding the back pressure" },
        ],
        explanation:
          "Always clear the area first. Then roll in with coordinated aileron and rudder, add a little back pressure as the bank builds, and neutralize the ailerons and rudder once the bank is where you want it.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "slips-and-skids",
      title: "Slips and skids",
      body: [
        "When rudder and aileron are out of balance, the turn is **uncoordinated** and the airplane moves slightly sideways through the air.",
        "In a **slip**, there is too little rudder for the bank. The nose points toward the outside of the turn, and the ball rolls to the **inside**, toward the low wing. In a **skid**, there is too much rudder. The tail swings out, the nose points toward the inside, and the ball slides to the **outside** of the turn.",
        "The fix is the same either way: step on the ball until it is centered again.",
      ],
      visual: {
        name: "turn-coordinator",
        props: { turnRate: 1, ball: 0.6 },
        alt: "Turn coordinator showing a right turn with the ball displaced to the right, toward the inside of the turn.",
      },
      callouts: [
        {
          kind: "safety",
          title: "Skids near the ground",
          text: "A skidding turn at low speed, such as using extra rudder to tighten the turn onto final approach, can lead to a stall in which one wing drops sharply into a spin. Keep the ball centered, especially close to the ground.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff6-diagnose-skid",
        format: "image-choice",
        conceptIds: ["coordinated-flight"],
        prompt: "The airplane is in a left turn and the turn coordinator looks like this. What is happening, and what is the fix?",
        visual: {
          name: "turn-coordinator",
          props: { turnRate: -1, ball: 0.6 },
          alt: "Turn coordinator showing a standard-rate left turn with the ball displaced to the right of center.",
        },
        options: [
          { id: "skid-right-rudder", text: "A skid; press the right rudder pedal to center the ball" },
          {
            id: "slip-left-rudder",
            text: "A slip; add more left rudder",
            feedback: "In a slip the ball rolls to the inside of the turn, which would be the left here. This ball is on the outside.",
          },
          {
            id: "skid-left-rudder",
            text: "A skid; add more left rudder",
            feedback: "There is already too much left rudder. More would push the ball farther right. Step on the ball instead.",
          },
          {
            id: "coordinated",
            text: "Coordinated flight; no correction needed",
            feedback: "In coordinated flight the ball is centered.",
          },
        ],
        answer: "skid-right-rudder",
        explanation:
          "In a left turn, a ball sitting to the right is on the outside of the turn, which means a skid from too much left rudder. Step on the ball: right rudder pressure brings it back to center.",
        difficulty: 3,
      },
    },
    {
      type: "question",
      question: {
        id: "ff6-adverse-yaw-scenario",
        format: "scenario",
        conceptIds: ["adverse-yaw", "coordinated-flight"],
        scenario:
          "During a lesson, Priya rolls into a right turn using only the yoke. She notices the nose first swings slightly left before the turn begins, and the ball moves to the right of center.",
        prompt: "What should she do differently on her next turn?",
        options: [
          { id: "right-rudder", text: "Press right rudder together with right aileron as she rolls in" },
          {
            id: "left-rudder",
            text: "Press left rudder to help the nose swing left",
            feedback: "The nose swinging left is the problem. Left rudder would make the adverse yaw worse.",
          },
          {
            id: "more-aileron",
            text: "Roll in faster with more aileron so the yaw ends sooner",
            feedback: "Bigger aileron movements create more adverse yaw, not less.",
          },
          {
            id: "rudder-only",
            text: "Turn with the rudder alone and leave the yoke centered",
            feedback: "Rudder alone yaws the nose and makes the airplane skid. A coordinated turn starts with aileron, helped by rudder.",
          },
        ],
        answer: "right-rudder",
        explanation:
          "The leftward swing and the ball on the inside of a right turn both point to a slip caused by adverse yaw. Adding right rudder as she adds right aileron keeps the nose on track and the ball centered.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "ff6-p-lower-nose",
      format: "true-false",
      conceptIds: ["pitch-control"],
      prompt: "With the power left unchanged, lowering the nose usually makes the airspeed increase.",
      answer: true,
      explanation:
        "True. Lowering the nose reduces the angle of attack and starts a descent, and the airplane speeds up, like a bike rolling downhill.",
      difficulty: 1,
    },
    {
      id: "ff6-p-steeper-bank-turn-rate",
      format: "multiple-choice",
      conceptIds: ["roll-and-bank"],
      prompt: "At the same airspeed, what happens to the rate of turn as the pilot steepens the bank?",
      options: [
        { id: "increases", text: "It increases, because more of the lift points sideways" },
        {
          id: "decreases",
          text: "It decreases",
          feedback: "A steeper bank tilts more lift sideways, so the airplane turns faster, not slower.",
        },
        {
          id: "same",
          text: "It stays the same",
          feedback: "Rate of turn depends on bank angle and airspeed. More bank at the same speed means a quicker turn.",
        },
      ],
      answer: "increases",
      explanation:
        "Steepening the bank makes the horizontal component of lift larger. At the same airspeed, that bigger sideways pull turns the airplane faster and in a tighter circle.",
      difficulty: 2,
    },
    {
      id: "ff6-p-bank-without-back-pressure",
      format: "multiple-choice",
      conceptIds: ["roll-and-bank", "pitch-control"],
      prompt: "A pilot rolls into a 30° bank but adds no back pressure. What tends to happen?",
      options: [
        { id: "descends", text: "The airplane starts to descend" },
        {
          id: "climbs",
          text: "The airplane starts to climb",
          feedback: "Tilting the lift leaves less of it pointing up, so the airplane sinks rather than climbs.",
        },
        {
          id: "no-change",
          text: "Nothing changes",
          feedback: "With part of the lift now pointing sideways, the upward part is smaller than the weight.",
        },
      ],
      answer: "descends",
      explanation:
        "In a bank, the vertical component of lift is smaller than the total lift. Without a little back pressure to make more lift, it no longer balances weight and the airplane descends.",
      difficulty: 2,
    },
    {
      id: "ff6-p-adverse-yaw-cause",
      format: "multiple-choice",
      conceptIds: ["adverse-yaw"],
      prompt: "What causes adverse yaw?",
      options: [
        { id: "induced-drag", text: "Extra induced drag on the wing whose aileron is lowered" },
        {
          id: "propeller",
          text: "The propeller pulling the airplane to one side",
          feedback: "Propeller effects are real, but adverse yaw comes from the ailerons.",
        },
        {
          id: "less-drag",
          text: "Less drag on the rising wing",
          feedback: "The rising wing has more lift and therefore more induced drag, not less.",
        },
        {
          id: "rudder",
          text: "The rudder moving opposite the ailerons",
          feedback: "Adverse yaw happens even when the rudder is not moved at all.",
        },
      ],
      answer: "induced-drag",
      explanation:
        "The lowered aileron gives its wing more lift, and more lift brings more induced drag. That drag holds the rising wing back and yaws the nose away from the turn.",
      difficulty: 2,
    },
    {
      id: "ff6-p-match-coordination",
      format: "match",
      conceptIds: ["coordinated-flight"],
      prompt: "Match each kind of flight with what the inclinometer shows.",
      pairs: [
        { id: "coordinated", term: "Coordinated", definition: "Ball centered; the nose follows the flight path" },
        { id: "slip", term: "Slip", definition: "Too little rudder for the bank; ball toward the inside of the turn" },
        { id: "skid", term: "Skid", definition: "Too much rudder for the bank; ball toward the outside of the turn" },
      ],
      explanation:
        "The ball shows whether rudder and aileron are balanced. Centered is coordinated, inside is a slip and outside is a skid.",
      difficulty: 2,
    },
    {
      id: "ff6-p-step-on-ball",
      format: "multiple-choice",
      conceptIds: ["coordinated-flight"],
      prompt: "In straight flight, the inclinometer ball sits to the left of center. Which rudder pedal should you press?",
      options: [
        { id: "left", text: "The left pedal" },
        {
          id: "right",
          text: "The right pedal",
          feedback: "Pressing right rudder would push the ball even farther left.",
        },
        {
          id: "neither",
          text: "Neither; use aileron instead",
          feedback: "Aileron changes the bank. The ball is centered with rudder.",
        },
      ],
      answer: "left",
      explanation:
        "Step on the ball. With the ball to the left, press the left pedal until the ball returns to the center.",
      difficulty: 2,
    },
  ],
};

export default lesson;
