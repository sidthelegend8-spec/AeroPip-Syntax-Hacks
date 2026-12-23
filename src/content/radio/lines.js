/*
 * Everything heard on the radio. Fictional airports and aircraft, in the wording of FAA Order JO 7110.65.
 * Each line has a clip at /radio/<id>.mp3, made by video/scripts/radio-voice.mjs. "(static)" becomes noise.
 */
const GROUND = "Cedar Valley Ground";
const TOWER = "Cedar Valley Tower";
const PIPER = "Piper 361G";
const CESSNA = "Cessna 519H";

const by = (who, lines) => Object.fromEntries(Object.entries(lines).map(([id, text]) => [id, { who, text }]));

export const LINES = {
  "atis-charlie": {
    who: "Cedar Valley ATIS (recording)",
    text: "Cedar Valley information Charlie. One six five three Zulu. Wind zero four zero at eight. Visibility one zero. Sky clear. Temperature two two, dew point one zero. Altimeter three zero one two. Landing and departing Runway four. Advise on initial contact you have information Charlie.",
  },
  ...by(GROUND, {
    "g-hello": "Skyhawk Eight Four Two Bravo, Cedar Valley Ground.",
    "g-full-callsign": "Aircraft calling ground, say full call sign.",
    "g-say-callsign": "Aircraft calling ground, say call sign.",
    "g-say-position": "Skyhawk Eight Four Two Bravo, say position.",
    "g-say-request": "Skyhawk Eight Four Two Bravo, say request.",
    "g-verify-atis": "Skyhawk Four Two Bravo, verify you have information Charlie.",
    "g-taxi-first": "Skyhawk Eight Four Two Bravo, Cedar Valley Ground, Runway four, taxi via Alpha.",
    "g-taxi": "Skyhawk Four Two Bravo, Runway four, taxi via Alpha.",
    "g-taxi-hold": "Skyhawk Four Two Bravo, Runway four, taxi via Alpha, hold short of Runway one three.",
    "g-verify-runway": "Skyhawk Four Two Bravo, verify assigned runway.",
    "g-neg-runway": "Skyhawk Four Two Bravo, negative, Runway four.",
    "g-readback-hold": "Skyhawk Four Two Bravo, read back hold instructions.",
    "g-neg-hold": "Skyhawk Four Two Bravo, negative, hold short of Runway one three. Read back hold instructions.",
    "g-readback-correct": "Skyhawk Four Two Bravo, readback correct.",
    "g-position": "Skyhawk Four Two Bravo, say position.",
    "g-request": "Skyhawk Four Two Bravo, say request.",
    "g-neg-cross": "Skyhawk Four Two Bravo, negative, hold short of Runway one three.",
    "g-cross": "Skyhawk Four Two Bravo, cross Runway one three at Alpha.",
    "g-neg-crossing": "Skyhawk Four Two Bravo, negative, cross Runway one three at Alpha.",
    "g-taxi-ramp": "Skyhawk Four Two Bravo, Cedar Valley Ground, taxi to the flight school ramp via Alpha.",
    "g-say-again": "Skyhawk Four Two Bravo, I say again, hold short of Runway one three, landing traffic.",
  }),
  "g-garbled": {
    who: GROUND,
    text: "Skyhawk Four Two Bravo, (static) Runway one three, (static).",
  },
  ...by(TOWER, {
    "t-full-callsign": "Aircraft calling tower, say full call sign.",
    "t-say-callsign": "Aircraft calling tower, say call sign.",
    "t-say-position": "Skyhawk Eight Four Two Bravo, say position.",
    "t-say-request": "Skyhawk Eight Four Two Bravo, say request.",
    "t-neg-runway-entry": "Skyhawk Eight Four Two Bravo, negative, hold short of Runway four.",
    "t-line-up": "Skyhawk Four Two Bravo, Runway four, line up and wait, traffic landing Runway one three.",
    "t-neg-line-up": "Skyhawk Four Two Bravo, negative, Runway four, line up and wait.",
    "t-verify-runway": "Skyhawk Four Two Bravo, verify assigned runway.",
    "t-neg-runway": "Skyhawk Four Two Bravo, negative, Runway four.",
    "t-takeoff": "Skyhawk Four Two Bravo, Runway four, cleared for takeoff.",
    "t-traffic": "Skyhawk Four Two Bravo, traffic, two o'clock, three miles, southbound, Skylane, two thousand five hundred.",
    "t-traffic-ask": "Skyhawk Four Two Bravo, verify you have the traffic in sight.",
    "t-traffic-no-factor": "Skyhawk Four Two Bravo, roger, traffic no factor.",
    "t-atis-delta": "Skyhawk Eight Four Two Bravo, information Delta is current.",
    "t-enter": "Skyhawk Four Two Bravo, Cedar Valley Tower, enter left downwind Runway four, report midfield.",
    "t-neg-enter": "Skyhawk Four Two Bravo, negative, enter left downwind Runway four.",
    "t-land": "Skyhawk Four Two Bravo, Runway four, cleared to land.",
    "t-neg-land": "Skyhawk Four Two Bravo, negative, Runway four, cleared to land.",
    "t-exit": "Skyhawk Four Two Bravo, turn right at Alpha, contact ground, one two one point seven.",
    "t-neg-frequency": "Skyhawk Four Two Bravo, negative, contact ground, one two one point seven.",
    "t-hold-landing": "Skyhawk Four Two Bravo, Runway four, cleared to land, hold short of Runway one three, traffic, Cessna landing Runway one three.",
    "t-continue": "Skyhawk Four Two Bravo, roger, continue.",
    "t-delta-takeoff": "Skyhawk Four Two Delta, Runway four, cleared for takeoff.",
    "t-not-for-you": "Skyhawk Four Two Bravo, negative, hold short of Runway four.",
  }),
  "d-takeoff": { who: "Skyhawk 42D", text: "Runway four, cleared for takeoff, Skyhawk Four Two Delta." },
  ...by(PIPER, {
    "p-base": "Birch Point traffic, Piper Three Six One Golf, turning left base, Runway one eight, full stop, Birch Point.",
    "p-clear": "Birch Point traffic, Piper Three Six One Golf, clear of Runway one eight, Birch Point.",
  }),
  ...by(CESSNA, {
    "c-hold": "Birch Point traffic, Cessna Five One Niner Hotel, holding short of Runway one eight, Birch Point.",
    "c-depart": "Birch Point traffic, Cessna Five One Niner Hotel, departing Runway one eight, to the south, Birch Point.",
  }),
};
