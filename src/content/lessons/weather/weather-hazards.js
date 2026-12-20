import { ACS_PRIVATE, AIM, AWH, PHAK } from "../../references";

const lesson = {
  id: "weather-hazards",
  subjectId: "weather",
  order: 5,
  title: "Weather Hazards",
  summary:
    "Spot the warning signs of thunderstorms, icing, fog, turbulence and wind shear, and learn the FAA's advice for staying clear of them.",
  objective:
    "Recognize the ingredients, life cycle and hazards of thunderstorms and the AIM's avoidance guidance, explain when structural icing forms and why it is dangerous, name the main fog types, describe convective, mechanical and mountain wave turbulence, and explain wind shear and microbursts.",
  estimatedMinutes: 11,
  concepts: [
    {
      id: "thunderstorms",
      label: "Thunderstorms",
      description:
        "Thunderstorms need moisture, unstable air and lift. They grow through cumulus, mature and dissipating stages, and pilots should stay at least 20 NM from any storm identified as severe.",
    },
    {
      id: "structural-icing",
      label: "Structural icing",
      description:
        "Ice forms on the airframe when visible moisture meets a surface at or below freezing. It spoils the airflow, cutting lift and adding drag.",
    },
    {
      id: "fog",
      label: "Fog",
      description:
        "Fog forms when temperature and dew point meet near the ground. Its types are named for how it forms: radiation, advection, upslope, precipitation-induced and steam fog.",
    },
    {
      id: "turbulence",
      label: "Turbulence",
      description:
        "Turbulence comes from rising and sinking air (convective), wind over obstacles (mechanical) and strong wind across mountains in stable air (mountain waves).",
    },
    {
      id: "wind-shear",
      label: "Wind shear and microbursts",
      description:
        "Wind shear is a sudden change in wind speed or direction. A microburst is an intense downdraft that hits an airplane with a headwind, then a downdraft and tailwind.",
    },
  ],
  references: [
    { ...AWH, section: "Chapter 22: Thunderstorms (22.2 Ingredients, 22.3 Life Cycle, 22.8 Thunderstorm Avoidance)" },
    { ...AWH, section: "Chapter 20: Icing (20.2 Supercooled Water, 20.3 Structural Icing)" },
    { ...AWH, section: "Chapter 18: Weather and Obstructions to Visibility (18.1.1 Fog)" },
    { ...AWH, section: "Chapter 19: Turbulence (19.2 Causes of Turbulence, 19.2.4 Wind Shear); Chapter 16, 16.2: Mountain Waves" },
    { ...AIM, section: "Chapter 7, Section 1: 7-1-24 Microbursts, 7-1-26 Thunderstorms, 7-1-27 Thunderstorm Flying" },
    { ...PHAK, section: "Chapter 12: Weather Theory (Thunderstorms, Hazards, Icing)" },
    { ...ACS_PRIVATE, section: "Area of Operation I: Preflight Preparation, Task C: Weather Information (PA.I.C.K3b and K3g to K3j)" },
  ],
  steps: [
    {
      type: "concept",
      id: "how-thunderstorms-grow",
      title: "How thunderstorms grow",
      body: [
        "A **thunderstorm** is a storm made by a **cumulonimbus** cloud. It always has lightning and thunder, and usually strong gusts and heavy rain, sometimes hail. Every thunderstorm needs three **ingredients**: enough **moisture** (water vapor), **unstable air**, and something to **lift** the air and start it rising, such as a front, wind blowing up a slope, or the ground heating up on a hot afternoon.",
        "A single storm cell goes through three stages, often in about 30 minutes. In the **cumulus stage**, strong **updrafts** build the cloud upward, sometimes faster than 3,000 ft per minute. In the **mature stage**, rain reaches the ground and drags air down with it, so strong **downdrafts** blow right beside the updrafts. This is the most violent stage. In the **dissipating stage**, downdrafts take over, the rain tapers off, and the flat, spreading **anvil** top may be all that is left.",
        "Most thunderstorms are made of several cells at different stages, so an area of storms can last for hours. A **squall line** is a long line of storms, often on or ahead of a cold front, that is usually too tall to fly over and hard to get around.",
      ],
      visual: {
        name: "cloud-types",
        props: { highlight: "cumulonimbus", showLabels: true, showHeights: true },
        alt: "The cloud families arranged by height, with the towering cumulonimbus cloud and its anvil top highlighted.",
      },
      callouts: [
        {
          kind: "simplified",
          text: "The handbooks name the first stage slightly differently. The Pilot's Handbook calls it the cumulus stage, and the Aviation Weather Handbook calls it the towering cumulus stage. Both mean the stage of strong updrafts before rain reaches the ground.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx5-storm-life-cycle",
        format: "order",
        conceptIds: ["thunderstorms"],
        prompt: "Put the stages of a thunderstorm cell in order, from first to last.",
        items: [
          { id: "cumulus", text: "Cumulus stage: strong updrafts build the cloud upward" },
          { id: "mature", text: "Mature stage: rain reaches the ground, with updrafts and downdrafts side by side" },
          { id: "dissipating", text: "Dissipating stage: downdrafts take over and the rain tapers off" },
        ],
        explanation:
          "Updrafts build the cloud in the cumulus stage. The mature stage starts when rain reaches the ground and is the most violent. In the dissipating stage, downdrafts cut off the rising air and the storm dies away.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "thunderstorm-hazards",
      title: "Thunderstorm hazards and how to avoid them",
      body: [
        "Every thunderstorm is a hazard, and you cannot tell how bad one is by looking at it. Inside and around storms you can meet **severe turbulence**, **hail**, **lightning**, **icing**, sudden **wind shifts** and near-zero visibility. Severe turbulence can reach **20 miles** from a severe storm. Hail can fall miles outside the cloud, especially under the **anvil**. A storm's **gust front**, its rush of cold outflow air, can race up to 15 miles ahead of the rain.",
        "The FAA's guidance is clear. **Stay at least 20 nautical miles (NM) from any thunderstorm identified as severe** or giving an intense radar echo, especially under the anvil. **Never fly under a thunderstorm**, even if you can see through to the other side. **Don't take off or land** with a storm approaching. Treat **vivid, frequent lightning** as a sign of a severe storm.",
        "Radar pictures sent to the cockpit show where storms **were**, not where they are, and can be 15 to 20 minutes older than they look. Use them to choose a route that avoids storms entirely, not to weave between them. If you can't get around an area of storms, **land and wait** for them to pass.",
      ],
      callouts: [
        {
          kind: "safety",
          title: "Give storms room",
          text: "A thunderstorm can toss, damage or destroy any airplane, and a small trainer cannot climb over one. Before a real flight, get an official briefing from Flight Service (1-800-WX-BRIEF or 1800wxbrief.com) and check aviationweather.gov. If storms are forecast along your route, the safest plan is to wait.",
        },
        {
          kind: "example",
          title: "Example: a storm in the way",
          text: "A pilot flying toward fictional Birch Point sees a storm ahead with frequent lightning and clear air under its dark base. The airport is on the far side. Flying under a storm is never safe, so the pilot turns back to Fairhaven and waits for the storm to move on.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx5-severe-storm-distance",
        format: "numeric",
        conceptIds: ["thunderstorms"],
        prompt:
          "The FAA advises pilots to stay at least how far from any thunderstorm identified as severe or giving an intense radar echo? Enter the distance in nautical miles.",
        answer: 20,
        tolerance: 0,
        unit: "NM",
        explanation:
          "Stay at least 20 NM away from severe storms, especially under the anvil. Severe turbulence can reach up to 20 miles from a severe thunderstorm, and hail can fall miles outside the cloud.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "structural-icing",
      title: "Structural icing",
      body: [
        "**Structural icing** is ice that builds up on the outside of the airplane: wings, tail, propeller, windshield and antennas. It forms when **supercooled water**, liquid droplets colder than freezing, hits the airplane and freezes on contact.",
        "So structural icing needs two things: **visible moisture**, such as cloud, rain or drizzle, and an airplane surface at or below **freezing (0°C)**. Be alert for icing whenever you are near visible moisture and the temperature is close to 0°C. An airplane that has been cold-soaked up high can even stay below freezing for a while after it descends into warmer air.",
        "Ice is dangerous because it ruins the smooth airflow over the wing. Frost or ice no rougher than coarse sandpaper on the leading edge or upper surface can cut lift by about **30 percent** and raise drag by up to **40 percent**. The airplane needs more power, **stalls at a higher speed**, and may become hard to control. The weight of the ice matters far less than the damage to the airflow.",
        "**Rime ice** is rough and milky and forms from small droplets. **Clear ice** forms from larger droplets, is glossy and hard to see, and is more hazardous. **Freezing rain** can cause severe icing, and if **ice pellets** are falling, there is freezing rain somewhere above.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Example data, not live weather",
          text: "The outside air temperature at 4,500 ft is minus 2°C, and light rain is falling from the clouds above. Liquid rain in below-freezing air is freezing rain, which can cause severe clear icing. This is a reason to turn back or land, not to press on.",
        },
        {
          kind: "note",
          title: "Get out of it",
          text: "The Aviation Weather Handbook says a pilot's first move in icing is to leave the visible moisture: descend below the cloud bases, climb above the tops, or turn to a different course. If that is not possible, move to an altitude where the temperature is above freezing. Frost on the wings before takeoff harms lift in the same way as ice.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx5-icing-ingredients",
        format: "multiple-choice",
        conceptIds: ["structural-icing"],
        prompt: "Which two conditions together cause structural icing?",
        options: [
          { id: "moisture-freezing", text: "Visible moisture and an airplane surface at or below freezing" },
          {
            id: "humid-warm",
            text: "High humidity and a temperature well above freezing",
            feedback: "Above freezing, water stays liquid on the airplane. Structural icing needs a surface at or below 0°C.",
          },
          {
            id: "clear-cold",
            text: "Clear skies and very cold air",
            feedback: "Without visible moisture, such as cloud or rain, there is no water to freeze onto the airplane.",
          },
          {
            id: "wind-turbulence",
            text: "Strong winds and moderate turbulence",
            feedback: "Wind and turbulence are hazards of their own, but they do not make ice.",
          },
        ],
        answer: "moisture-freezing",
        explanation:
          "Structural icing forms when supercooled droplets in visible moisture, such as cloud, rain or drizzle, strike an airplane whose surface is at or below freezing and freeze on contact.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "fog-types",
      title: "Fog",
      body: [
        "**Fog** is a cloud with its base on the ground, and it cuts visibility to less than 5/8 of a statute mile. It forms when the air's **temperature** and **dew point** become equal or nearly equal, so the air is saturated. Fog seldom forms when they are more than about 2°C (4°F) apart, so a small, shrinking spread is a warning sign.",
        "Fog types are named for how they form. **Radiation fog** forms over land on clear nights with light wind, as the ground cools the air above it. It often clears in the morning. **Advection fog** forms when moist air moves over a colder surface, often along coasts. It can roll in at any time of day or night and is usually more widespread and longer-lasting.",
        "**Upslope fog** forms when wind pushes moist, stable air up rising ground, cooling it. Unlike radiation fog, it can form under cloudy skies. **Precipitation-induced fog**, also called frontal fog, forms when rain falls through cool air and adds moisture until it is saturated. It is common with warm fronts and can cover large areas. **Steam fog** forms when very cold air moves over warmer water and rises like steam, often with bumpy air.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Example data, not live weather",
          text: "At sunset at fictional Birch Point, the sky is clear, the wind is calm, the temperature is 7°C and the dew point is 6°C. The temperature will keep falling overnight, so radiation fog is likely by morning, and an early departure may have to wait until it clears.",
        },
        {
          kind: "note",
          title: "Freezing fog",
          text: "Fog droplets can stay liquid below freezing. This freezing fog can coat an airplane with ice, even while it is taxiing.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx5-fog-match",
        format: "match",
        conceptIds: ["fog"],
        prompt: "Match each type of fog with how it forms.",
        pairs: [
          { id: "radiation", term: "Radiation fog", definition: "The ground cools the air above it on a clear night with light wind" },
          { id: "advection", term: "Advection fog", definition: "Moist air is blown over a colder surface, often along a coast" },
          { id: "upslope", term: "Upslope fog", definition: "Wind pushes moist, stable air up rising ground" },
          { id: "precipitation", term: "Precipitation-induced fog", definition: "Rain falling through cool air saturates it, often near a warm front" },
          { id: "steam", term: "Steam fog", definition: "Very cold air moves over warmer water" },
        ],
        explanation:
          "Each fog type is named for how the air reaches saturation: cooling from the ground (radiation), moving over a cold surface (advection), rising up a slope (upslope), or gaining moisture from rain (precipitation-induced) or warm water (steam).",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "turbulence",
      title: "Turbulence",
      body: [
        "**Turbulence** is irregular, bumpy motion of the airplane caused by changes in the wind. It is reported as **light** (slight bumps), **moderate** (bigger changes, but always in control), **severe** (large, sudden changes, and the airplane may be out of control for a moment) or **extreme** (violent, and it may damage the airplane).",
        "**Convective turbulence** comes from rising and sinking currents of air. It is strongest on warm, sunny afternoons with light wind. Puffy cumulus clouds mark it: expect bumps below and inside them, and usually smoother air above their tops. **Mechanical turbulence** happens when wind flows over buildings, trees, hills and other obstacles. The stronger the wind and the rougher the ground, the worse it gets.",
        "**Mountain wave turbulence** happens when strong wind blows across a mountain ridge in stable air. The air flows over in waves that can reach far downwind. Smooth, lens-shaped **lenticular clouds** may mark the waves, and ragged **rotor clouds** may mark violent, rolling air below them, but the waves can also be there with no clouds at all. With wind of 20 knots or more at ridge level, expect moderate or worse turbulence when flying low over mountains.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Example: a windy arrival",
          text: "A strong wind is blowing across the hangars and trees beside the runway at fictional Dunmore Regional. On final approach downwind of them, expect mechanical turbulence and gusty changes in airspeed.",
        },
        {
          kind: "note",
          title: "Other kinds",
          text: "Wind shear also causes turbulence, as the next step explains. Clear-air turbulence is usually found much higher, normally above 15,000 ft near the jet stream. Wake turbulence, the swirling air behind other aircraft, is covered in the Airspace and Airports course.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx5-cumulus-bumps",
        format: "scenario",
        conceptIds: ["turbulence"],
        scenario:
          "Example data, not live weather: on a hot, sunny summer afternoon, Alex is cruising at 3,500 ft over the fictional training area beneath scattered puffy cumulus clouds. The wind is light, but the ride is bumpy.",
        prompt: "What is the most likely cause of the bumps?",
        options: [
          { id: "convective", text: "Convective turbulence from rising currents of warm air" },
          {
            id: "mountain",
            text: "Mountain wave turbulence from strong wind across a ridge",
            feedback: "Mountain waves need strong wind blowing across a ridge in stable air. The wind here is light.",
          },
          {
            id: "clear-air",
            text: "Clear-air turbulence from the jet stream overhead",
            feedback: "Clear-air turbulence is usually found much higher, normally above 15,000 ft near the jet stream.",
          },
          {
            id: "mechanical",
            text: "Mechanical turbulence from strong wind over buildings",
            feedback: "Mechanical turbulence needs a strong wind flowing over obstacles. The wind here is light.",
          },
        ],
        answer: "convective",
        explanation:
          "Sunny afternoons heat the ground unevenly, so bubbles of warm air rise and cooler air sinks. Cumulus clouds mark the tops of these currents, and the air is usually smoother above the cloud tops.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "wind-shear-microbursts",
      title: "Wind shear and microbursts",
      body: [
        "**Wind shear** is a sudden, large change in wind speed or direction over a short distance. It can happen at any altitude, but it is most dangerous close to the ground during takeoff and landing, when there is little room to recover. It often comes with thunderstorms, fronts, temperature inversions and strong surface winds, and it often goes undetected.",
        "A **microburst** is a small, intense **downdraft** that spreads out in all directions when it hits the ground. As it comes down it is usually less than 1 mile across, and its outflow near the ground can be about 2 1/2 miles wide. Downdrafts can reach **6,000 ft per minute**, and the wind near the surface can reach **45 knots**.",
        "An airplane flying through a microburst first meets a **headwind**, so airspeed and climb improve. Then come the **downdraft** and a **tailwind**: airspeed and lift drop suddenly, which can push the airplane into the ground. A microburst keeps getting stronger for about 5 minutes after it hits the ground and seldom lasts more than 15 minutes.",
        "Warning signs include heavy rain under a storm, **virga** (rain that evaporates before it reaches the ground) and a ring of blowing dust. Microbursts can also come from harmless-looking clouds, so give all convective clouds near the airport plenty of room.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Example: a sudden gain",
          text: "Sam is on final approach to fictional Alder Field at 70 knots, with a rain shower a few miles away, when the airspeed suddenly jumps to 85 knots. That headwind gain could be the leading edge of a microburst, with a downdraft and tailwind right behind it. Sam should be ready to go around and climb away early.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "wx5-microburst-tf",
        format: "true-false",
        conceptIds: ["wind-shear"],
        prompt: "When an airplane first flies into a microburst, its airspeed usually drops right away.",
        answer: false,
        explanation:
          "False. The first part of a microburst is usually a headwind, which makes airspeed and climb look better. Then the downdraft and tailwind arrive, and airspeed and lift drop sharply. A sudden airspeed gain near a storm can be the first warning.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "wx5-p-ingredients",
      format: "multiple-choice",
      conceptIds: ["thunderstorms"],
      prompt: "Which three ingredients does a thunderstorm need?",
      options: [
        { id: "moisture-unstable-lift", text: "Moisture, unstable air and something to lift the air" },
        {
          id: "dry-stable-wind",
          text: "Dry air, stable air and a strong wind",
          feedback: "Dry, stable air works against storms. A storm needs moisture and air that keeps rising once it starts.",
        },
        {
          id: "cold-high-clear",
          text: "Cold air, high pressure and clear skies",
          feedback: "None of these supplies the moisture, instability and lift that a storm needs.",
        },
        {
          id: "front-fog-drizzle",
          text: "A warm front, fog and drizzle",
          feedback: "A front can provide lift, but fog and drizzle come with stable air. A storm also needs unstable air.",
        },
      ],
      answer: "moisture-unstable-lift",
      explanation:
        "Thunderstorms need enough water vapor, unstable air, and a lifting force such as a front, wind up a slope or surface heating to get the air rising.",
      difficulty: 1,
    },
    {
      id: "wx5-p-ice-pellets",
      format: "scenario",
      conceptIds: ["structural-icing"],
      scenario:
        "Example data, not live weather: before a winter flight from fictional Fairhaven, a pilot learns that ice pellets are falling at the airport. The air at the surface is below freezing, and a warm front lies to the south.",
      prompt: "What do the ice pellets tell the pilot?",
      options: [
        { id: "freezing-rain", text: "There is freezing rain above, a serious icing hazard" },
        {
          id: "too-cold",
          text: "The air above is too cold for icing, since the pellets are already frozen",
          feedback: "Ice pellets start as rain in a warmer layer above, then freeze as they fall through colder air. That means freezing rain aloft.",
        },
        {
          id: "fog",
          text: "Radiation fog will form within the hour",
          feedback: "Ice pellets tell you about the layers of air above, not about fog forming at the surface.",
        },
        {
          id: "mountain-wave",
          text: "There is mountain wave turbulence nearby",
          feedback: "Ice pellets come from precipitation falling through layers of different temperatures, not from mountain waves.",
        },
      ],
      answer: "freezing-rain",
      explanation:
        "Rain forms above the frontal surface, where the air is warmer than freezing, then falls into below-freezing air. If that cold layer is deep, the drops freeze into ice pellets. So ice pellets mean freezing rain above, where icing can be severe.",
      difficulty: 3,
    },
    {
      id: "wx5-p-radiation-fog",
      format: "multiple-choice",
      conceptIds: ["fog"],
      prompt:
        "Example data, not live weather: at sunset at fictional Cedar Valley, the sky is clear, the wind is calm, and the temperature and dew point are 2°C apart and getting closer. What is most likely by early morning?",
      options: [
        { id: "radiation", text: "Radiation fog that clears in the morning" },
        {
          id: "steam",
          text: "Steam fog",
          feedback: "Steam fog needs very cold air moving over warmer water.",
        },
        {
          id: "upslope",
          text: "Upslope fog",
          feedback: "Upslope fog needs wind pushing moist air up rising ground. The wind here is calm.",
        },
        {
          id: "thunderstorms",
          text: "Thunderstorms",
          feedback: "A clear, calm night cools the air near the ground and makes it stable, not the unstable, rising air storms need.",
        },
      ],
      answer: "radiation",
      explanation:
        "Clear skies let the ground cool quickly at night, and calm wind keeps the cooled air near the surface. Once the temperature reaches the dew point, radiation fog forms. It usually clears in the morning as the sun warms the ground.",
      difficulty: 2,
    },
    {
      id: "wx5-p-mountain-wave-tf",
      format: "true-false",
      conceptIds: ["turbulence"],
      prompt: "Mountain wave turbulence can only happen when lenticular clouds are visible.",
      answer: false,
      explanation:
        "False. Lenticular and rotor clouds can mark mountain waves, but only when there is enough moisture to form them. Strong waves and rotors can also happen in clear air with little or no visual warning.",
      difficulty: 2,
    },
    {
      id: "wx5-p-microburst-shear",
      format: "numeric",
      conceptIds: ["wind-shear"],
      prompt:
        "The AIM says the surface winds in a microburst can reach 45 knots. An airplane crossing one meets a 45-knot headwind on one side and a 45-knot tailwind on the other. What is the total change in wind? Enter knots.",
      given: [
        { label: "Headwind on entry", value: "45 kt" },
        { label: "Tailwind on exit", value: "45 kt" },
      ],
      answer: 90,
      tolerance: 0,
      unit: "kt",
      explanation:
        "45 + 45 = 90 knots. Going from a 45-knot headwind to a 45-knot tailwind is a 90-knot swing, far more than a small trainer's whole approach speed.",
      difficulty: 2,
    },
    {
      id: "wx5-p-identify-cb",
      format: "identify",
      conceptIds: ["thunderstorms"],
      prompt: "The cloud names on this picture are hidden. Select the cloud that produces thunderstorms.",
      visual: {
        name: "cloud-types",
        props: { showLabels: false, showHeights: true },
        alt: "The cloud families arranged by height with their names hidden. Each cloud can be selected.",
      },
      answer: "cumulonimbus",
      explanation:
        "Thunderstorms come from cumulonimbus, the towering cloud with a flat, spreading anvil top. Its strong updrafts build it from low levels to great heights.",
      difficulty: 1,
    },
  ],
};

export default lesson;
