/*
 * The radio guide: what Flare answers radio questions from, and the page at /guide. Written for this app, checked
 * against the FAA's Aeronautical Information Manual (AIM) and its Pilot/Controller Glossary in December 2026.
 * `asks` is never shown: it holds other words people use when they ask about that part, for the search.
 */
export const GUIDE = [
  {
    id: "first-call",
    asks: "start begin talk tower ground contact introduce first",
    title: "The first call",
    text: [
      "The **first call** has four parts: who you are calling, who you are, where you are, and what you want. \"Cedar Valley Ground, Skyhawk Eight Four Two Bravo, at the flight school ramp, ready to taxi.\"",
      "Think the call through before you press the button, and listen first so you don't talk over someone. Everyone on a frequency shares it, and only one person can talk at a time.",
    ],
    mission: "first-call",
    source: "AIM 4-2-2 and 4-2-3",
  },
  {
    id: "call-sign",
    asks: "name tail registration skyhawk student",
    title: "Your call sign",
    text: [
      "A **call sign** is the airplane's name on the radio: its type and its registration, like Skyhawk Eight Four Two Bravo. Say it in every call, so the controller knows who is talking.",
      "Use the full call sign first. You may shorten it to the last three characters, Skyhawk Four Two Bravo, only after the controller has done so. With no control tower, always say all of it, because nobody can shorten it for you.",
      "Student pilots may add the words student pilot to their first call. Controllers then give extra help and speak more slowly.",
    ],
    mission: "first-call",
    source: "AIM 4-2-4",
  },
  {
    id: "readback",
    asks: "repeat back just only roger enough controller mistake wrong error",
    title: "Reading back",
    text: [
      "A **readback** repeats the important part of an instruction, so the controller can catch a mistake before it matters. Always read back the runway you are given, any instruction to hold short of a runway, and any clearance to cross, enter, take off from or land on one.",
      "Saying roger is not a readback. It only tells the controller that you heard something, not that you heard it right.",
    ],
    mission: "taxi",
    source: "AIM 4-3-18 and 4-4-7",
  },
  {
    id: "hold-short",
    asks: "stop cross crossing runway permission allowed",
    title: "Hold short",
    text: [
      "**Hold short** means stop before that runway and wait, because another airplane may be using it. Read it back with the runway: \"hold short of Runway one three.\"",
      "You need a clearance for every runway you cross. A taxi instruction to your own runway does not let you cross another one on the way. If you are not sure, stop and ask.",
    ],
    mission: "taxi",
    source: "AIM 4-3-18, 14 CFR 91.129(i)",
  },
  {
    id: "line-up-and-wait",
    asks: "position enter runway",
    title: "Line up and wait",
    text: [
      "**Line up and wait** means taxi onto the runway, line up for takeoff, and stop there. It is not a takeoff clearance. The controller is usually waiting for another airplane to move out of the way.",
      "Read it back with the runway, and start the takeoff only when you hear cleared for takeoff.",
    ],
    mission: "takeoff",
    source: "Pilot/Controller Glossary, AIM 5-2-5",
  },
  {
    id: "clearances",
    asks: "cleared clearance permission allowed takeoff land landing",
    title: "Cleared for takeoff, cleared to land",
    text: [
      "At an airport with a working control tower you need a **clearance** to take off and another one to land. Read it back with the runway and your call sign: \"Runway four, cleared to land, Skyhawk Four Two Bravo.\"",
      "An instruction to enter the traffic pattern is not a landing clearance. If you are close to the runway and have not heard cleared to land, ask or go around.",
    ],
    mission: "landing",
    source: "AIM 4-3-2 and 4-4-7, 14 CFR 91.129(i)",
  },
  {
    id: "roger",
    asks: "yes no understood ok okay copy",
    title: "Roger, wilco, affirmative and negative",
    text: [
      "**Roger** means I received all of your last message. It does not mean yes, and it does not mean you will do it.",
      "**Wilco** means I received your message, I understand it, and I will do it.",
      "**Affirmative** means yes, and **negative** means no. Answer a yes or no question with one of these, never with roger.",
    ],
    mission: "first-call",
    source: "Pilot/Controller Glossary",
  },
  {
    id: "say-again",
    asks: "unable refuse repeat hear unclear help",
    title: "Say again, unable and correction",
    text: [
      "**Say again** asks for a repeat. Use it whenever you missed something, because guessing is worse than asking.",
      "**Unable** means you cannot do what you were asked. Say it and give the reason in a few words. The pilot in command decides what is safe, and the controller will find another way.",
      "**Correction** means you made a mistake, and the right version comes next.",
    ],
    mission: "goes-wrong",
    source: "Pilot/Controller Glossary, AIM 4-4-1",
  },
  {
    id: "atis",
    asks: "information charlie letter recording weather broadcast",
    title: "ATIS, the recorded report",
    text: [
      "**ATIS** is a recording with the airport's weather, the runway in use and other news. Each new recording gets the next letter, such as information Charlie.",
      "Listen to it before your first call, then say the letter. The controller then knows what you have heard and does not have to read you the weather.",
    ],
    mission: "first-call",
    source: "AIM 4-1-13",
  },
  {
    id: "traffic",
    asks: "two o'clock other airplane look see",
    title: "When the controller points out traffic",
    text: [
      "**Traffic** is another airplane near you. The controller says where to look like the hours on a clock, so two o'clock is ahead of you and to the right, then how far away it is and which way it is going.",
      "Say **traffic in sight** when you see it, or **negative contact** when you don't. Never say you see it when you are not sure.",
    ],
    mission: "takeoff",
    source: "AIM 4-1-15, Pilot/Controller Glossary",
  },
  {
    id: "no-tower",
    asks: "self announce unicom ctaf small airport",
    title: "Airports with no control tower",
    text: [
      "Where there is **no control tower**, pilots tell each other where they are on a shared frequency. Start with the airport's name and the word traffic, and end with the airport's name again, because other airports can share the same frequency.",
      "Call about 10 miles out, then when you enter the downwind, turn base, turn final, and when you are clear of the runway. Nobody gives clearances there, so you never ask for one.",
    ],
    mission: "no-tower",
    source: "AIM 4-1-9",
  },
  {
    id: "pattern",
    asks: "downwind base final circuit left right",
    title: "The traffic pattern",
    text: [
      "The **traffic pattern** is the path airplanes fly around a runway before they land. **Downwind** runs beside the runway, opposite to the landing direction. **Base** turns toward it, and **final** lines up with it.",
      "Turns are to the left unless the airport says otherwise. When a controller gives you a side, like left downwind, read the side back.",
    ],
    mission: "landing",
    source: "AIM 4-3-3",
  },
  {
    id: "numbers",
    asks: "niner nine digits digit altitude heading frequency",
    title: "Saying numbers",
    text: [
      "Say each digit of a **runway, call sign, heading or frequency** on its own: Runway one three, never Runway thirteen. Nine is said niner, so it can't be mixed up with five.",
      "Altitudes up to 17,900 feet are said in thousands and hundreds: two thousand five hundred.",
    ],
    mission: "landing",
    source: "AIM 4-2-8 and 4-2-9",
  },
  {
    id: "alphabet",
    asks: "alpha bravo charlie delta echo letters spelling",
    title: "The radio alphabet",
    text: [
      "The **radio alphabet** gives every letter a word that can't be misheard: Alpha, Bravo, Charlie, Delta, Echo, Foxtrot, Golf, Hotel, India, Juliett, Kilo, Lima, Mike, November, Oscar, Papa, Quebec, Romeo, Sierra, Tango, Uniform, Victor, Whiskey, X-ray, Yankee, Zulu.",
      "B and D sound alike on a noisy radio, Bravo and Delta don't. Taxiways are named the same way, so taxiway A is Alpha.",
    ],
    mission: "taxi",
    source: "AIM 4-2-7",
  },
  {
    id: "go-around",
    asks: "abort landing cancel",
    title: "Going around",
    text: [
      "To **go around** means to stop the landing, climb, and try again. It is always allowed, and it is the right choice whenever something on the runway or about the landing looks wrong.",
      "Fly the airplane first, then say it: \"going around.\" You don't need permission.",
    ],
    mission: "goes-wrong",
    source: "AIM 4-3-2, Airplane Flying Handbook Chapter 9",
  },
  {
    id: "similar-call-signs",
    asks: "someone else other wrong airplane hear answer",
    title: "A call that isn't for you",
    text: [
      "Two airplanes with **similar call signs** can be on one frequency, like Four Two Bravo and Four Two Delta. Listen to all of the call sign before you act or answer.",
      "If a call isn't for you, stay silent. If you aren't sure, ask the controller to check who it was for.",
    ],
    mission: "goes-wrong",
    source: "AIM 4-2-4",
  },
  {
    id: "mayday",
    asks: "emergency help pan engine failure distress",
    title: "Mayday and pan-pan",
    text: [
      "**Mayday**, said three times, tells everyone on the frequency that an airplane is in serious danger and needs help right away. **Pan-pan**, said three times, is for something urgent that is not that serious yet.",
      "Fly the airplane first, then call on the frequency you are already using. Say who you are, where you are, what is wrong and what you want to do. The emergency frequency everywhere is 121.5.",
    ],
    mission: "goes-wrong",
    source: "AIM 6-3-1 and 6-3-2",
  },
];

/** The skills a call is marked on, by the `key` of its needs in missions.js. `guide` is the part that explains it. */
export const SKILLS = {
  station: { label: "naming who you are calling", guide: "first-call" },
  callsign: { label: "giving the right call sign", guide: "call-sign" },
  position: { label: "saying where you are", guide: "first-call" },
  request: { label: "saying what you want", guide: "first-call" },
  answer: { label: "answering the question", guide: "roger" },
  runway: { label: "reading back the runway", guide: "readback" },
  hold: { label: "reading back hold short", guide: "hold-short" },
  crossing: { label: "reading back a runway crossing", guide: "hold-short" },
  instruction: { label: "reading back line up and wait", guide: "line-up-and-wait" },
  clearance: { label: "reading back a clearance", guide: "clearances" },
  pattern: { label: "reading back the pattern side", guide: "pattern" },
  frequency: { label: "reading back a frequency", guide: "numbers" },
  intent: { label: "saying what you will do", guide: "no-tower" },
  end: { label: "ending with the airport name", guide: "no-tower" },
  quiet: { label: "staying silent when a call isn't for you", guide: "similar-call-signs" },
  order: { label: "putting the parts in the right place", guide: "first-call" },
  extra: { label: "leaving out things that don't belong", guide: "clearances" },
};
