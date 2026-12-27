// Turns text into comparable words for the lesson search.

const FILLER = new Set(
  "a an and any are as at be been being but by can could did do does doing for from get gets getting give had has have he her here him his how i i'm if in into is it it's its itself just let me mean means meant more most my need needs no not of off on one or our out over please say should show so some such tell than that that's the their them then there these they thing things this those to too under until up us use used uses using very was way we well were what what's whats when where which while who whom why will with would you your explain describe define definition difference between vs versus about work works happen happens kind kinds called best safe bad good near many much make makes made go goes going know want name thing word words term".split(
    " ",
  ),
);

// What learners type, and what our lessons call it.
const SAME = { plane: "airplane", planes: "airplane", aircraft: "airplane", aeroplane: "airplane", icing: "ice", storm: "thunderstorm", storms: "thunderstorm", calculate: "find", compute: "find", computing: "find", form: "grow", forms: "grow", develop: "grow", 3: "three", 4: "four", 5: "five", 6: "six" };

// Phrases that must read as one thing. The last ones look like something in our lessons but are not in them.
const PHRASES = [
  [/\bcent(er|re) of gravity\b/g, "cg"],
  [/\baoa\b/g, "angle of attack"],
  [/\bground speed\b/g, "groundspeed"],
  [/\bair speed\b/g, "airspeed"],
  [/\bholding patterns?\b/g, "holdingpattern"],
  [/\bils approach(es)?\b/g, "instrument approach"],
  [/\binstrument approach(es)?\b/g, "instrumentapproach"],
  [/\btak(e|es|ing) off\b/g, "takeoff"],
  [/\bgo arounds?\b/g, "goaround"],
  [/\bground effect\b/g, "groundeffect"],
];

// What a beginner asks, in the words our lessons use. Only for questions.
const ASKED = [
  [/\bhow (cold|hot|warm)\b/g, "temperature"],
  [/\b(planes?|airplanes?|aircraft|they|it) (actually |really )?(fly|flies|stays? (up|in the (air|sky)))\b/g, "wing makes lift"],
];

/** Cuts common endings, so "stalls", "stalled" and "stalling" all match. Rough on purpose: both sides are cut alike. */
export function stem(word) {
  if (word.length <= 3) return word;
  let w = word;
  if (/ies$/.test(w)) w = `${w.slice(0, -3)}y`;
  else if (/[^aious]s$/.test(w)) w = w.slice(0, -1);
  if (/[^aeiou]y?ing$/.test(w) && w.length > 5) w = w.slice(0, -3).replace(/([bdgmnprt])\1$/, "$1");
  else if (/[^e]ed$/.test(w) && w.length > 4) w = w.slice(0, -2).replace(/([bdgmnprt])\1$/, "$1");
  w = w.replace(/ction$/, "ct");
  if (/[^e]e$/.test(w) && w.length > 3) w = w.slice(0, -1);
  return w;
}

const plainText = (text) => String(text).normalize("NFKC").toLowerCase().replace(/[’‘]/g, "'").replace(/-/g, " ");
const swap = (text, phrases) => phrases.reduce((t, [phrase, same]) => t.replace(phrase, same), text);

/** The words of a question. */
export const askedWords = (question) => words(swap(plainText(question), ASKED));

/** Every word of a text, cut to its stem, filler removed. */
export function words(text) {
  const found = swap(plainText(text), PHRASES).match(/[a-z0-9]+(?:['.][a-z0-9]+)*/g);
  return (found ?? [])
    .map((w) => w.replace(/'s$/, ""))
    .filter((w) => !FILLER.has(w))
    .map((w) => stem(SAME[w] ?? w));
}
