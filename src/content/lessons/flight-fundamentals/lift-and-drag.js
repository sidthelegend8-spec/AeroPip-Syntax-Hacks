import { AFH, PHAK } from "../../references";

const lesson = {
  id: "lift-and-drag",
  subjectId: "flight-fundamentals",
  order: 3,
  title: "Lift and Drag",
  summary: "Find out what controls lift, why a wing stalls, and where the two kinds of drag come from.",
  objective:
    "Explain the factors that affect lift, describe the critical angle of attack and stalls, and compare parasite drag, induced drag and total drag, including L/D max.",
  estimatedMinutes: 8,
  concepts: [
    {
      id: "lift-factors",
      label: "Factors that affect lift",
      description:
        "Angle of attack, airspeed, air density and wing area and shape all change how much lift a wing produces.",
    },
    {
      id: "critical-aoa-stall",
      label: "Critical angle of attack and stalls",
      description:
        "A wing stalls when it exceeds its critical angle of attack, which can happen at any airspeed, attitude or power setting.",
    },
    {
      id: "parasite-drag",
      label: "Parasite drag",
      description:
        "Drag from moving the airplane through the air (form, interference and skin friction drag), which grows as airspeed increases.",
    },
    {
      id: "induced-drag",
      label: "Induced drag",
      description: "Drag created as a by-product of producing lift, greatest at low airspeed and high angle of attack.",
    },
    {
      id: "total-drag-ld",
      label: "Total drag and L/D max",
      description:
        "Total drag is parasite plus induced drag, and it is lowest at the airspeed for the maximum lift-to-drag ratio (L/D max).",
    },
  ],
  references: [
    { ...PHAK, section: "Chapter 4: Principles of Flight" },
    { ...PHAK, section: "Chapter 5: Aerodynamics of Flight" },
    { ...AFH, section: "Chapter 5: Maintaining Aircraft Control: Upset Prevention and Recovery Training" },
  ],
  steps: [
    {
      type: "concept",
      id: "what-controls-lift",
      title: "What controls how much lift?",
      body: [
        "The lift a wing produces depends on four main things: its **angle of attack**, its **airspeed**, the **air density** and the **wing's area and shape**. More angle of attack (up to a limit), more speed, denser air or a bigger wing all mean more lift.",
        "Engineers sum this up in the **lift equation**: Lift = lift coefficient × ½ × air density × airspeed² × wing area. The **lift coefficient** stands for the angle of attack and the airfoil's shape. You won't need to calculate with it, but notice that airspeed is **squared**.",
        "Squaring gives speed a big effect. At the same angle of attack, **doubling the airspeed gives four times the lift**. That's why, to keep lift equal to weight in level flight, a pilot lowers the angle of attack when speeding up and raises it when slowing down.",
      ],
      visual: {
        name: "airfoil",
        props: { angleOfAttack: 6, showFlow: true },
        alt: "Airfoil at a moderate angle of attack with airflow lines curving over and under it.",
      },
      callouts: [
        {
          kind: "simplified",
          text: "The lift equation is shown here only to reveal the relationships. In this lesson you only need to know which way each factor pushes lift, and that speed counts squared.",
        },
        {
          kind: "example",
          title: "Feel the square",
          text: "Ride a bike at 10 mph, then at 20 mph. The push of the air on you at 20 mph is about four times as strong, not just twice. Air forces grow with the square of speed, and lift is one of them.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff3-lift-increase",
        format: "multiple-choice",
        conceptIds: ["lift-factors"],
        prompt: "Which change, by itself, would increase the lift a wing produces?",
        options: [
          { id: "faster", text: "Flying faster at the same angle of attack" },
          {
            id: "lighter",
            text: "Making the airplane lighter",
            feedback: "A lighter airplane needs less lift, but being lighter doesn't make the wing produce more lift at the same speed and angle of attack.",
          },
          {
            id: "lower-aoa",
            text: "Reducing the angle of attack at the same airspeed",
            feedback: "Below the critical angle of attack, a smaller angle of attack produces less lift, not more.",
          },
          {
            id: "smaller-wing",
            text: "Using a smaller wing",
            feedback: "Less wing area means less lift at the same speed and angle of attack.",
          },
        ],
        answer: "faster",
        explanation:
          "At the same angle of attack, lift grows with the square of airspeed, so flying faster increases lift. The other changes either reduce lift or only change how much lift is needed.",
        difficulty: 1,
      },
    },
    {
      type: "question",
      question: {
        id: "ff3-lift-triple-speed",
        format: "numeric",
        conceptIds: ["lift-factors"],
        prompt:
          "A model wing in a wind tunnel is tested at 30 kt and then at 90 kt, at the same angle of attack and air density. How many times more lift does it make at 90 kt? Enter a whole number.",
        given: [
          { label: "First test airspeed", value: "30 kt" },
          { label: "Second test airspeed", value: "90 kt" },
          { label: "Angle of attack and air density", value: "Unchanged" },
          { label: "Rule", value: "Lift varies with the square of airspeed" },
        ],
        answer: 9,
        tolerance: 0,
        unit: "times",
        explanation:
          "The airspeed is three times as fast (90 ÷ 30 = 3). Lift varies with the square of airspeed, so it grows by 3 × 3 = 9 times.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "critical-angle-and-stalls",
      title: "The critical angle of attack",
      body: [
        "Raising the angle of attack increases lift, but only up to a point called the **critical angle of attack**. On many light airplane wings this is somewhere around 16° to 20°, depending on the design. Beyond it, the air can no longer follow the curved upper surface and breaks away in turbulent eddies.",
        "Lift then drops sharply and drag rises. This is a **stall**. A stall is caused by too much angle of attack, not by low speed itself, so it can happen at **any airspeed, any attitude and any power setting**.",
        "To recover, the pilot must first **reduce the angle of attack**, usually by moving the control forward to lower the nose. Once the wing is flying again, the pilot levels the wings, adds power as needed and returns to normal flight.",
      ],
      visual: {
        name: "airfoil",
        props: { angleOfAttack: 18, showFlow: true },
        alt: "Airfoil tilted steeply, about 18 degrees, to the relative wind, close to its critical angle of attack.",
      },
      callouts: [
        {
          kind: "safety",
          text: "Stalls are practiced only with a flight instructor, at a safe altitude well above the ground. In every stall, the first recovery step is to reduce the angle of attack.",
        },
        {
          kind: "note",
          title: "Stall warning",
          text: "Training airplanes have a stall warning horn or light that comes on shortly before the wing reaches its critical angle of attack, giving the pilot time to react.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff3-stall-any-speed",
        format: "true-false",
        conceptIds: ["critical-aoa-stall"],
        prompt: "A wing can stall only when the airplane is flying slowly with its nose pointed high.",
        answer: false,
        explanation:
          "False. A wing stalls whenever it exceeds its critical angle of attack. That can happen at any airspeed, in any attitude and at any power setting, for example if a pilot pulls back sharply at high speed.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "parasite-drag",
      title: "Parasite drag",
      body: [
        "Drag comes in two main kinds. **Parasite drag** is all the drag that is not caused by making lift. It comes from simply pushing the airplane through the air.",
        "It has three parts. **Form drag** comes from the shape of the airplane and its parts pushing air aside. **Interference drag** happens where airflows meet and mix, such as where the wing joins the fuselage. **Skin friction drag** comes from air rubbing over the airplane's surfaces.",
        "Parasite drag **increases with airspeed**, roughly with the square of the speed. Fly twice as fast and parasite drag becomes about four times as large.",
      ],
      visual: {
        name: "drag-curve",
        props: { highlight: "parasite" },
        alt: "Graph of drag against airspeed with the parasite drag curve highlighted, rising steeply as airspeed increases.",
      },
      callouts: [
        {
          kind: "example",
          title: "Smoothing the airflow",
          text: "Many training airplanes have smooth covers over their wheels, often called wheel pants, to reduce form drag. Keeping the airplane clean helps too: dirt, bugs and rough paint all add skin friction drag.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff3-match-parasite",
        format: "match",
        conceptIds: ["parasite-drag"],
        prompt: "Match each type of parasite drag with its cause.",
        pairs: [
          { id: "form", term: "Form drag", definition: "Air pushed aside by the shape of the airplane and its parts" },
          {
            id: "interference",
            term: "Interference drag",
            definition: "Airflows meeting and mixing where parts join, like the wing and fuselage",
          },
          { id: "skin", term: "Skin friction drag", definition: "Air rubbing against the airplane's surfaces" },
        ],
        explanation:
          "All three are parasite drag: drag that comes from moving the airplane through the air rather than from making lift. All three grow as airspeed increases.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "induced-drag",
      title: "Induced drag",
      body: [
        "The second kind of drag, **induced drag**, is a by-product of making lift. Any wing that produces lift also produces some induced drag.",
        "Higher pressure under the wing pushes air around the wingtips toward the lower pressure on top, forming swirling **wingtip vortices**. These vortices and the wing's downwash tilt the lift slightly backward. That rearward part of the lift is induced drag.",
        "Induced drag is **greatest at low airspeed and high angle of attack**, when the wing works hardest to make enough lift. As airspeed increases and the angle of attack decreases, induced drag gets smaller.",
      ],
      visual: {
        name: "drag-curve",
        props: { highlight: "induced" },
        alt: "Graph of drag against airspeed with the induced drag curve highlighted, highest at low airspeed and falling as speed increases.",
      },
      callouts: [
        {
          kind: "safety",
          title: "Wake turbulence",
          text: "The wingtip vortices behind large airplanes, called wake turbulence, can be strong enough to roll a small airplane. They are strongest behind airplanes that are heavy, clean (gear and flaps up) and slow. Pilots learn specific ways to avoid them.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff3-induced-trend",
        format: "image-choice",
        conceptIds: ["induced-drag"],
        prompt:
          "The highlighted curve shows induced drag. According to the graph, what happens to induced drag as airspeed increases, and why?",
        visual: {
          name: "drag-curve",
          props: { highlight: "induced" },
          alt: "Drag against airspeed graph with the induced drag curve highlighted, starting high at the slow end and falling toward the fast end.",
        },
        options: [
          { id: "decreases-aoa", text: "It decreases, because the wing needs less angle of attack at higher speed" },
          {
            id: "increases-friction",
            text: "It increases, because faster air rubs harder on the wing",
            feedback: "Air rubbing on the surface is skin friction, a parasite drag. The highlighted induced drag curve falls as speed rises.",
          },
          {
            id: "same",
            text: "It stays the same, because the wing makes the same lift at every speed",
            feedback: "Lift stays about equal to weight in level flight, but the angle of attack needed to make it changes with speed, and so does induced drag.",
          },
          {
            id: "decreases-thrust",
            text: "It decreases, because the engine makes more thrust at higher speed",
            feedback: "The trend is right, but the reason isn't. Thrust is a separate force; induced drag depends on how hard the wing works to make lift.",
          },
        ],
        answer: "decreases-aoa",
        explanation:
          "At higher airspeed the wing makes the lift it needs at a lower angle of attack. Weaker vortices and less downwash mean less induced drag.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "total-drag-and-ld-max",
      title: "Total drag and L/D max",
      body: [
        "**Total drag** is parasite drag plus induced drag. Because induced drag falls and parasite drag rises as airspeed increases, total drag forms a U-shaped curve: high at very low speeds, high at very high speeds and lowest in between.",
        "The bottom of that curve is where the airplane makes the lift it needs for the least drag. This is the **maximum lift-to-drag ratio**, or **L/D max**. At this point, parasite drag and induced drag are about equal.",
        "Flying at the L/D max speed gets the most efficiency from the airplane. In a power-off glide, it gives the greatest distance for the altitude lost, which is why the **best glide speed** in an airplane's handbook is based on it.",
      ],
      visual: {
        name: "drag-curve",
        props: { highlight: "ld-max" },
        alt: "U-shaped total drag curve with its lowest point marked L/D max, where the parasite and induced drag curves cross.",
      },
      callouts: [
        {
          kind: "example",
          title: "Why best glide matters",
          text: "Picture an engine failure at 3,000 ft. Holding the handbook's best glide speed lets the airplane glide farther than flying faster or slower, which gives the pilot more choices of where to land.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "ff3-glide-scenario",
        format: "scenario",
        conceptIds: ["total-drag-ld", "induced-drag", "parasite-drag"],
        scenario:
          "During a practice engine failure with her instructor at 3,000 ft, Lena pulls the throttle to idle. She wants to glide as far as possible toward a field ahead. The airplane's handbook lists a best glide speed of 68 kt.",
        prompt: "Which choice gives Lena the longest glide, and why?",
        options: [
          { id: "best-glide", text: "Hold 68 kt, because that is close to L/D max, where total drag is lowest" },
          {
            id: "stretch",
            text: "Raise the nose and slow to 55 kt to stretch the glide",
            feedback: "Below best glide speed, induced drag rises and the glide gets steeper. Raising the nose also moves the wing closer to a stall.",
          },
          {
            id: "dive",
            text: "Lower the nose and fly 100 kt to reach the field sooner",
            feedback: "Above best glide speed, parasite drag climbs quickly, so the airplane loses altitude faster and covers less distance.",
          },
          {
            id: "any-speed",
            text: "Any airspeed works, because drag is the same at every speed",
            feedback: "Total drag changes a lot with airspeed. It is lowest at L/D max, which is exactly why best glide speed matters.",
          },
        ],
        answer: "best-glide",
        explanation:
          "At L/D max the airplane has the least total drag, so it loses the least altitude for each mile it glides. Holding the handbook's best glide speed keeps it close to that point.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "ff3-p-hot-high-lift",
      format: "multiple-choice",
      conceptIds: ["lift-factors"],
      prompt:
        "On a hot day at a high-elevation airport, the air is much less dense than on a cool day at sea level. If the wing moves through the air at the same speed and angle of attack, how does its lift compare?",
      options: [
        { id: "less", text: "The wing makes less lift in the thinner air" },
        {
          id: "more",
          text: "The wing makes more lift because the air is warm",
          feedback: "Warm air at high elevation is less dense, and less dense air produces less lift.",
        },
        {
          id: "same",
          text: "Lift is the same, because density doesn't affect lift",
          feedback: "Air density is one of the main factors in the lift equation. Thinner air means less lift.",
        },
      ],
      answer: "less",
      explanation:
        "Less dense air means less lift at the same speed and angle of attack. That is one reason airplanes need a longer takeoff run at hot, high airports: they must move faster through the thin air to make enough lift.",
      difficulty: 2,
    },
    {
      id: "ff3-p-slowing-level",
      format: "multiple-choice",
      conceptIds: ["lift-factors"],
      prompt: "An airplane slows down while staying in level flight. What must the pilot do to keep lift equal to weight?",
      options: [
        { id: "raise-aoa", text: "Gradually increase the angle of attack" },
        {
          id: "lower-aoa",
          text: "Gradually decrease the angle of attack",
          feedback: "Less speed and less angle of attack would both reduce lift, so the airplane would start to descend.",
        },
        {
          id: "keep-aoa",
          text: "Keep the angle of attack the same",
          feedback: "At a lower speed, the same angle of attack makes less lift, so the airplane would start to descend.",
        },
      ],
      answer: "raise-aoa",
      explanation:
        "Lift depends on both airspeed and angle of attack. As speed drops, the pilot raises the angle of attack to keep making enough lift, staying below the critical angle.",
      difficulty: 3,
    },
    {
      id: "ff3-p-stall-recovery-order",
      format: "order",
      conceptIds: ["critical-aoa-stall"],
      prompt: "Put these stall recovery actions in the correct order.",
      items: [
        { id: "reduce-aoa", text: "Lower the nose to reduce the angle of attack" },
        { id: "level-wings", text: "Roll the wings level" },
        { id: "add-power", text: "Add power as needed" },
        { id: "return", text: "Return to the desired flight path" },
      ],
      explanation:
        "The wing can't produce normal lift again until its angle of attack is below critical, so reducing angle of attack always comes first. Leveling the wings, adding power and returning to the flight path follow.",
      difficulty: 3,
    },
    {
      id: "ff3-p-parasite-speed",
      format: "true-false",
      conceptIds: ["parasite-drag"],
      prompt: "Parasite drag gets smaller as an airplane flies faster.",
      answer: false,
      explanation:
        "False. Parasite drag grows as airspeed increases, roughly with the square of the speed. It is induced drag that gets smaller at higher speeds.",
      difficulty: 2,
    },
    {
      id: "ff3-p-vortices",
      format: "multiple-choice",
      conceptIds: ["induced-drag"],
      prompt: "Which of these is most closely linked to induced drag?",
      options: [
        { id: "vortices", text: "Wingtip vortices" },
        {
          id: "wheel-pants",
          text: "Wheel fairings (wheel pants)",
          feedback: "Wheel fairings reduce form drag, which is a type of parasite drag.",
        },
        {
          id: "rough-paint",
          text: "A rough, dirty wing surface",
          feedback: "A rough surface increases skin friction drag, which is a type of parasite drag.",
        },
        {
          id: "wing-root",
          text: "The joint where the wing meets the fuselage",
          feedback: "Joints between parts cause interference drag, which is a type of parasite drag.",
        },
      ],
      answer: "vortices",
      explanation:
        "Wingtip vortices form because the wing is making lift, and together with downwash they tilt lift backward. That rearward tilt is induced drag.",
      difficulty: 2,
    },
    {
      id: "ff3-p-identify-ld-max",
      format: "identify",
      conceptIds: ["total-drag-ld"],
      prompt: "Select the point on the graph where total drag is lowest.",
      visual: {
        name: "drag-curve",
        props: {},
        alt: "Graph of parasite, induced and total drag plotted against airspeed, with selectable markers on the curves.",
      },
      answer: "ld-max",
      explanation:
        "Total drag is lowest at the bottom of its U-shaped curve, which is the L/D max point. Here the airplane makes its lift for the least drag.",
      difficulty: 2,
    },
  ],
};

export default lesson;
