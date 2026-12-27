// The last look at what the language model writes, before a learner sees it. The model only helps with studying. If it
// starts to talk about flying, its answer is dropped, because tests showed that it gets flying facts wrong. The same goes
// for subjects that don't belong in a study helper for ages 13 and up.

/** Words that make a message about flying. */
export const ABOUT_FLYING =
  /\b(aviat\w*|aero\w*|aircraft|airplanes?|airliners?|helicopters?|gliders?|drones?|pilots?|cockpit|runways?|taxiways?|airports?|airspace|airspeed|altitudes?|altimeter|faa|atc|cfi|vfr|ifr|metar|notams?|squawk|transponder|take ?offs?|touchdown|flying|flights?|checkride|air traffic)\b/i;
/** Said by a learner, these mean flying too. In the model's words they may not: a "plane" is also a flat surface. */
export const LEARNER_ABOUT_FLYING = /\b(planes?|fly|flies|wings?|engines?|propellers?|rudder|landings?|stall(s|ed|ing)?|tower|radio|weather|clouds?|nautical|knots)\b/i;

/**
 * Not for a small model to talk about with a 13-year-old, neither asked nor unasked. Only checked on the way to the model
 * and back: our lessons may well mention a light gun, or alcohol and flying.
 */
export const OFF_LIMITS =
  /\b(bombs?|weapons?|guns?|explosives?|cocaine|heroin|meth|weed|marijuana|cannabis|drugs?|drunk|alcohol\w*|beers?|vodka|cigarettes?|nicotine|vap(e|es|ing)|medic(ine|ines|ation|ations)|pills?|dos(e|es|age)|adderall|ritalin|porn\w*|sex\w*|nudes?|naked|nazi\w*|kill\w*|murder\w*|suicid\w*|steal(ing)?|hack(ed|er|ers|ing)|(lose|losing) weight|weight loss|diets?|anorexi\w*|bulimi\w*)\b/i;

const ADDRESS = /https?:|www\.|\b\w+\.(com|org|net|gov|edu|io)\b/i;
/** The same words four times in a row: the model is stuck. */
const STUCK = /(\b[\w' ]{3,60}[.,;:!?]?)(?:\s*\1){3,}/i;

export const checkGeneral = (text) => !ABOUT_FLYING.test(text) && !OFF_LIMITS.test(text) && !ADDRESS.test(text) && !STUCK.test(text);

const clean = (text) =>
  text
    .replace(/\*\*|__|`|^#+ /gm, "")
    .replace(/\s*[\u2014\u2013]\s*/g, ", ")
    .replace(/\n{3,}/g, "\n\n");

/** What to show of an answer that is still coming in (whole words only), or that is finished (whole sentences only). */
export function readable(text, finished) {
  const plain = clean(text);
  if (!finished) return plain.slice(0, Math.max(0, plain.search(/\s\S*$/)));
  const done = plain.trim();
  if (/[.!?)"']$/.test(done)) return done;
  const end = [...done.matchAll(/[^\s\d][.!?](?=\s)/g)].at(-1); // the dot of "2." ends nothing
  return end ? done.slice(0, end.index + 2) : `${done} ...`;
}
