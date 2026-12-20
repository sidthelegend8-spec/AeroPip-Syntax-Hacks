import { AIM, CHART_GUIDE, PHAK, cfr14 } from "../../references";

const lesson = {
  id: "special-use-airspace",
  subjectId: "airspace",
  order: 4,
  title: "Special Use Airspace and TFRs",
  summary: "Find out where military activity, security areas and temporary restrictions limit where you can fly, and how to check before every flight.",
  objective:
    "Recognize prohibited, restricted, warning, military operations and alert areas on a chart, explain what each one means for a VFR pilot, describe why temporary flight restrictions are issued, and explain why pilots check NOTAMs before every flight.",
  estimatedMinutes: 8,
  concepts: [
    {
      id: "prohibited-restricted",
      label: "Prohibited and restricted areas",
      description:
        "Flight in a prohibited area is not allowed, and entering an active restricted area, with its often invisible hazards, needs permission from the controlling agency.",
    },
    {
      id: "moa-warning-alert",
      label: "MOAs, warning and alert areas",
      description:
        "MOAs, warning areas and alert areas warn pilots about military activity or heavy training. Entering is not prohibited, but pilots should take extra care.",
    },
    {
      id: "tfrs",
      label: "Temporary flight restrictions",
      description:
        "Temporary flight restrictions are issued by NOTAM for events such as disasters, VIP visits, space operations, air shows and major sporting events.",
    },
    {
      id: "notam-check",
      label: "Checking NOTAMs before flight",
      description:
        "14 CFR 91.103 requires pilots to become familiar with all available information about a flight, so they check NOTAMs and TFRs before every flight.",
    },
  ],
  references: [
    { ...PHAK, section: "Chapter 15: Airspace, Special Use Airspace and Other Airspace Areas" },
    { ...AIM, section: "Chapter 3, Section 4: Special Use Airspace" },
    { ...AIM, section: "Chapter 3, Section 5, 3-5-3: Temporary Flight Restrictions" },
    { ...AIM, section: "Chapter 5, Section 1, 5-1-3: Notice to Airmen (NOTAM) System" },
    { ...CHART_GUIDE, section: "VFR Terms and Symbols: Special Use Airspace" },
    cfr14("91.103", "Preflight action"),
    cfr14("91.133", "Restricted and prohibited areas"),
    cfr14("91.137", "Temporary flight restrictions in the vicinity of disaster/hazard areas"),
    cfr14("91.141", "Flight restrictions in the proximity of the Presidential and other parties"),
    cfr14("91.143", "Flight limitation in the proximity of space flight operations"),
    cfr14("91.145", "Management of aircraft operations in the vicinity of aerial demonstrations and major sporting events"),
  ],
  steps: [
    {
      type: "concept",
      id: "what-is-sua",
      title: "What special use airspace is",
      body: [
        "Some activities, such as artillery firing or military training, are hazardous to airplanes passing by. **Special use airspace (SUA)** keeps those activities inside set boundaries, and it can limit flights that are not part of them.",
        "Each area is marked on the chart with a letter and a number: **P** for prohibited, **R** for restricted, **W** for warning and **A** for alert. **Military operations areas (MOAs)** use names instead, such as Kestrel MOA on our fictional chart.",
        "A table in the chart margin lists each area's **altitudes**, **times of use** and **controlling agency**. On real sectionals, prohibited, restricted and warning areas are drawn in **blue** with a hatched border, and MOAs and alert areas in **magenta** with a hatched border.",
      ],
      visual: {
        name: "airspace-chart",
        props: { showLegend: true },
        alt: "Stylized, fictional sectional excerpt with airspace boundaries, a restricted area labeled R-1001 and Kestrel MOA, plus a legend.",
      },
      callouts: [
        {
          kind: "simplified",
          title: "About our chart pictures",
          text: "Our chart drawing uses the app's own colors and line styles, not real chart colors. When this lesson mentions colors, it is describing real charts in words. On the drawing, tell areas apart by their labels and the legend.",
        },
        {
          kind: "safety",
          title: "Teaching drawings only",
          text: "R-1001, Kestrel MOA and every place on our chart are fictional. Never use this app's drawings for navigation. For real flights, use current official charts.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as4-match-letters",
        format: "match",
        conceptIds: ["prohibited-restricted", "moa-warning-alert"],
        prompt: "Match each chart label with the kind of special use airspace it marks.",
        pairs: [
          { id: "p", term: "P-40", definition: "Prohibited area" },
          { id: "r", term: "R-1001", definition: "Restricted area" },
          { id: "w", term: "W-237", definition: "Warning area" },
          { id: "a", term: "A-211", definition: "Alert area" },
          { id: "moa", term: "Kestrel MOA", definition: "Military operations area" },
        ],
        explanation:
          "The letter tells you the type: P, R, W and A. MOAs are named rather than numbered. R-1001 and Kestrel MOA are fictional; the other labels are real examples from the FAA's handbook.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "prohibited-and-restricted",
      title: "Prohibited and restricted areas",
      body: [
        "In a **prohibited area**, flight is not allowed. These areas exist for security or other reasons of national welfare. Well-known examples are **P-56** over the White House and the National Mall in Washington, D.C., and **P-40** around Camp David.",
        "A **restricted area** is not completely closed, but flight there is limited. It warns of **unusual, often invisible hazards** such as artillery firing, aerial gunnery or guided missiles. When it is active, you may not enter without permission from its **controlling agency**. Flying in without authorization can be extremely dangerous.",
        "Check the chart margin for the area's times and altitudes, and ask the controlling agency or ATC whether it is active. Some areas can also be activated at other times by NOTAM.",
      ],
      visual: {
        name: "airspace-chart",
        props: { highlight: "restricted-area", showLegend: true },
        alt: "Fictional chart excerpt with restricted area R-1001 highlighted.",
      },
      callouts: [
        {
          kind: "example",
          title: "Reading the margin",
          text: "Imagine the margin table for our fictional R-1001 says: to 8,000 ft MSL, 0700 to 1800 local Monday to Friday, controlling agency Lakeport Approach. On a Tuesday at 1000, it is scheduled to be active, so you would plan around it unless the controlling agency says otherwise.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as4-identify-restricted",
        format: "identify",
        conceptIds: ["prohibited-restricted"],
        prompt: "Select the restricted area.",
        visual: {
          name: "airspace-chart",
          props: {},
          alt: "Fictional chart excerpt with several selectable airspace areas, including a restricted area and a MOA.",
        },
        answer: "restricted-area",
        explanation:
          "R-1001 is the restricted area: R followed by a number. On a real sectional its border would be blue and hatched. Kestrel MOA is a military operations area, which has a name instead of a number.",
        difficulty: 1,
      },
    },
    {
      type: "concept",
      id: "moas-warning-alert",
      title: "MOAs, warning areas and alert areas",
      body: [
        "A **military operations area (MOA)** keeps military training, such as air combat practice and aerobatics, away from IFR traffic. VFR pilots may fly through, but should use **extreme caution** when it is active. Military pilots there may fly faster than 250 kt below 10,000 ft MSL. Activity changes often, so get the current status from Flight Service and contact the controlling agency for traffic advisories before entering.",
        "A **warning area** starts **3 NM off the U.S. coast** and extends outward, over domestic waters, international waters or both. It holds hazards like those in a restricted area, but because it can lie beyond U.S. jurisdiction, it can only warn pilots.",
        "An **alert area** contains a **high volume of pilot training** or an unusual kind of flying. Everyone there, whether training or just passing through, is **equally responsible for avoiding collisions**.",
        "**Controlled firing areas** are not charted at all. Their activity stops as soon as spotters or radar see an aircraft approaching, so pilots never need to change course for them.",
      ],
      visual: {
        name: "airspace-chart",
        props: { highlight: "moa", showLegend: true },
        alt: "Fictional chart excerpt with Kestrel MOA highlighted.",
      },
      callouts: [
        {
          kind: "note",
          title: "Two more to know",
          text: "Military training routes, charted as IR or VR lines, carry low, fast military flights, usually below 10,000 ft MSL at more than 250 kt. You may cross them, but keep a sharp lookout. National security areas ask pilots to avoid them voluntarily, and flight there can be temporarily prohibited by NOTAM.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as4-moa-vfr",
        format: "multiple-choice",
        conceptIds: ["moa-warning-alert"],
        prompt: "Which statement about flying VFR through a MOA is correct?",
        options: [
          {
            id: "caution",
            text: "It is allowed, but when the MOA is active you should use extreme caution and ask the controlling agency for traffic advisories",
          },
          {
            id: "permission",
            text: "You need permission from the military before entering, just like an active restricted area",
            feedback: "MOAs separate military training from IFR traffic. VFR pilots do not need permission to enter, though they should take great care.",
          },
          {
            id: "night-only",
            text: "MOAs are active only at night, so daytime flights can ignore them",
            feedback: "A MOA's status can change often. Check its times and current status for every flight.",
          },
          {
            id: "speed",
            text: "Military jets in an active MOA must stay under 250 kt below 10,000 ft MSL, so they are easy to spot",
            feedback: "Military aircraft are authorized to fly faster than 250 kt below 10,000 ft MSL in active MOAs, which makes them harder to see and avoid.",
          },
        ],
        answer: "caution",
        explanation:
          "VFR flight through a MOA is legal, but active MOAs hold fast, maneuvering military aircraft. Check the status with Flight Service and talk to the controlling agency before entering.",
        difficulty: 2,
      },
    },
    {
      type: "question",
      question: {
        id: "as4-alert-area-tf",
        format: "true-false",
        conceptIds: ["moa-warning-alert"],
        prompt:
          "In an alert area, the pilots training there are responsible for avoiding other traffic, so a pilot just passing through can relax the lookout.",
        answer: false,
        explanation:
          "False. In an alert area, pilots who are training and pilots passing through are equally responsible for avoiding collisions. With so much traffic, a transiting pilot should look out even harder.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "temporary-flight-restrictions",
      title: "Temporary flight restrictions",
      body: [
        "A **temporary flight restriction (TFR)** closes or limits airspace for a while. Each one is issued by a **NOTAM**, a Notice to Airmen, and it is not printed on your chart.",
        "The regulations list the reasons. TFRs protect people and relief aircraft at **disasters and hazards** such as wildfires or toxic spills, prevent crowds of sightseeing aircraft over a major incident, and protect **the President, Vice President and other public figures**. They also cover **space flight operations**, **air shows** and **major sporting events**.",
        "A TFR can appear with almost no warning, for example over a new wildfire. Its NOTAM gives the location, the size of the area, the altitudes, the times and the reason. Online briefing tools also show TFRs as shapes on a map, with the rules in plain language.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Example only, not a real NOTAM",
          text: "A wildfire starts near Fairhaven, a fictional town. A NOTAM beginning FLIGHT RESTRICTIONS closes the airspace within 3 NM of the fire, from the surface to 2,000 ft AGL, effective immediately, to give firefighting aircraft a safe place to work.",
        },
        {
          kind: "safety",
          title: "Know before you go",
          text: "Flying into a TFR breaks the regulations and can put you in the path of firefighting aircraft or security forces. Not knowing about it is no excuse, because pilots are expected to check before every flight.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as4-tfr-reasons",
        format: "multiple-choice",
        conceptIds: ["tfrs"],
        prompt: "Which of these could lead the FAA to issue a TFR?",
        options: [
          { id: "wildfire", text: "Firefighting aircraft working over a wildfire" },
          {
            id: "fog",
            text: "Low clouds and fog at an airport",
            feedback: "Bad weather is covered by the VFR weather minimums and weather reports, not by TFRs.",
          },
          {
            id: "chart",
            text: "A new edition of the sectional chart",
            feedback: "Charts are revised on a regular cycle. A TFR is a temporary restriction issued by NOTAM.",
          },
          {
            id: "flight-school",
            text: "A flight school starting a busy training program",
            feedback: "Heavy training is the kind of activity an alert area warns about. It is not a reason for a TFR.",
          },
        ],
        answer: "wildfire",
        explanation:
          "TFRs are issued for disasters and hazards such as wildfires, for VIP visits, for space operations, and for air shows and major sporting events.",
        difficulty: 2,
      },
    },
    {
      type: "concept",
      id: "check-notams",
      title: "Check NOTAMs before every flight",
      body: [
        "The rules say each pilot in command must, before a flight, **become familiar with all available information concerning that flight** (14 CFR 91.103). The FAA's guidance makes clear that this includes **NOTAMs**.",
        "**NOTAMs** carry time-critical, temporary news: a closed runway, a radio aid out of service, a new obstacle, an active special use area or a TFR. You can read them on the FAA's NOTAM Search website, get them from Flight Service, or see them in a flight planning app.",
        "Check NOTAMs and TFRs for your whole route, as close to departure as you can, because new ones can take effect at any time. In flight, ATC or Flight Service can give you updates for your destination.",
      ],
      callouts: [
        {
          kind: "example",
          title: "Example only, not a real NOTAM",
          text: "A NOTAM for Alder Field, a fictional airport, says runway 9/27 is closed today from 1400 to 1800 local for painting. Without it, you might plan a landing on a runway covered in wet paint and workers.",
        },
        {
          kind: "note",
          title: "Ask for what you need",
          text: "If you get a briefing from Flight Service, some notices, such as flight restrictions not tied to one airport, are given only when you ask. Always ask for all NOTAMs that affect your flight.",
        },
      ],
    },
    {
      type: "question",
      question: {
        id: "as4-recheck-notams",
        format: "scenario",
        conceptIds: ["notam-check", "tfrs"],
        scenario:
          "Diego checked NOTAMs the evening before his Saturday morning flight and found nothing unusual along his route. In the morning he is running late and plans to skip checking them again.",
        prompt: "What should Diego do?",
        options: [
          { id: "recheck", text: "Check NOTAMs and TFRs again just before the flight, because new ones can take effect at any time" },
          {
            id: "skip",
            text: "Skip it, because last night's check covers the whole weekend",
            feedback: "A TFR can be issued effective immediately, for example over a wildfire that started overnight.",
          },
          {
            id: "atc",
            text: "Skip it and count on ATC to warn him about any restrictions",
            feedback: "ATC may not know his route or even be talking to him. Knowing about restrictions is the pilot's job.",
          },
          {
            id: "ifr-only",
            text: "Check only the weather, because NOTAMs are for IFR pilots",
            feedback: "The preflight rule applies to every flight, and NOTAMs cover airspace, runways and more for VFR pilots too.",
          },
        ],
        answer: "recheck",
        explanation:
          "14 CFR 91.103 asks for all available information before the flight begins. New NOTAMs and TFRs can appear overnight, so a quick check right before departure is the safe habit.",
        difficulty: 3,
      },
    },
  ],
  practiceQuestions: [
    {
      id: "as4-p-identify-moa",
      format: "identify",
      conceptIds: ["moa-warning-alert"],
      prompt: "Select the military operations area (MOA).",
      visual: {
        name: "airspace-chart",
        props: {},
        alt: "Fictional chart excerpt with several selectable airspace areas, including a restricted area and a MOA.",
      },
      answer: "moa",
      explanation:
        "Kestrel MOA is the military operations area. MOAs are named, not numbered, and on a real sectional their border is magenta and hatched.",
      difficulty: 1,
    },
    {
      id: "as4-p-prohibited-tf",
      format: "true-false",
      conceptIds: ["prohibited-restricted"],
      prompt: "With good weather and a working radio, a VFR pilot may fly through a prohibited area such as P-56.",
      answer: false,
      explanation:
        "False. Flight in a prohibited area is not allowed. P-56 protects the White House and the National Mall, and good weather or a radio does not change that.",
      difficulty: 1,
    },
    {
      id: "as4-p-restricted-scenario",
      format: "scenario",
      conceptIds: ["prohibited-restricted"],
      scenario:
        "Lena plans a straight-line route that crosses R-1001 on the fictional chart, at an altitude inside the area's published limits. The margin table shows it is scheduled to be active during her flight.",
      prompt: "What should Lena do?",
      options: [
        { id: "around", text: "Plan a route around R-1001, unless the controlling agency tells her it is not active" },
        {
          id: "fast",
          text: "Fly straight through quickly to spend as little time inside as possible",
          feedback: "Entering an active restricted area without permission breaks the rules, however short the visit.",
        },
        {
          id: "look",
          text: "Fly through if she sees no military aircraft nearby",
          feedback: "The hazards in restricted areas, such as artillery shells or missiles, are often invisible.",
        },
        {
          id: "advisory",
          text: "Fly through, because restricted areas are only advisory",
          feedback: "Restricted areas are regulatory. Alert areas and MOAs are the ones that only warn pilots.",
        },
      ],
      answer: "around",
      explanation:
        "An active restricted area needs permission from its controlling agency. Planning around it is simple, and a quick call can tell her whether it is really active.",
      difficulty: 3,
    },
    {
      id: "as4-p-warning-area",
      format: "multiple-choice",
      conceptIds: ["moa-warning-alert"],
      prompt: "Where are warning areas found?",
      options: [
        { id: "offshore", text: "Over water, starting 3 NM off the U.S. coast and extending outward" },
        {
          id: "cities",
          text: "Over large cities",
          feedback: "Warning areas lie offshore. Busy cities usually sit under Class B or Class C airspace instead.",
        },
        {
          id: "airports",
          text: "Around towered airports",
          feedback: "Towered airports are surrounded by Class B, C or D airspace, not warning areas.",
        },
        {
          id: "mountains",
          text: "Over the highest mountains",
          feedback: "Terrain is shown with contour lines and MEFs. Warning areas cover hazardous activity over water.",
        },
      ],
      answer: "offshore",
      explanation:
        "A warning area begins 3 NM from the U.S. coast and extends outward, over domestic waters, international waters or both. It warns of hazards like those in restricted areas.",
      difficulty: 2,
    },
    {
      id: "as4-p-tfr-notice",
      format: "multiple-choice",
      conceptIds: ["tfrs"],
      prompt: "How is a TFR announced to pilots?",
      options: [
        { id: "notam", text: "In a NOTAM" },
        {
          id: "chart",
          text: "On the next edition of the sectional chart",
          feedback: "TFRs are temporary and are not printed on charts. Many would be over before the next edition came out.",
        },
        {
          id: "signs",
          text: "On signs posted at nearby airports",
          feedback: "TFRs are published by NOTAM, which you can read online or get from Flight Service.",
        },
        {
          id: "radio",
          text: "Only by ATC on the radio once you get close",
          feedback: "ATC may help, but the NOTAM is how a TFR is issued. Pilots must find it before the flight.",
        },
      ],
      answer: "notam",
      explanation:
        "Every TFR is issued by a NOTAM that gives its location, size, altitudes, times and reason. Check NOTAMs and TFR maps before each flight.",
      difficulty: 2,
    },
    {
      id: "as4-p-preflight-tf",
      format: "true-false",
      conceptIds: ["notam-check"],
      prompt:
        "14 CFR 91.103 requires a pilot in command to become familiar with all available information concerning a flight before it begins, and that includes NOTAMs.",
      answer: true,
      explanation:
        "True. The preflight action rule covers all available information, and FAA guidance names NOTAMs as part of it. That is why pilots check them for every flight.",
      difficulty: 1,
    },
  ],
};

export default lesson;
