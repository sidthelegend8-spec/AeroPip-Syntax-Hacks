/*
 * Turns text into a row of sounds, so that what a speech model wrote down can be compared with a phrase by how it
 * sounds. "Runway 13", "runway one three" and "run way 1-3" all become the same row.
 */
const DIGITS = { zero: "0", oh: "0", one: "1", won: "1", two: "2", to: "2", too: "2", three: "3", tree: "3", four: "4", for: "4", fore: "4", five: "5", fife: "5", six: "6", seven: "7", eight: "8", ate: "8", nine: "9", niner: "9" };
const TEENS = ["ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
// Said as small words far more often than as numbers, so missing one matters little.
const SMALL = new Set(["to", "too", "for", "fore", "oh"]);

const NUMBER_WEIGHT = 3;
const VOWEL_WEIGHT = 0.4;
const SOFT_R_WEIGHT = 0.6; // the r in "fire" or "north", which many accents drop

const isDigit = (word = "") => Boolean(DIGITS[word]) || /^\d+$/.test(word);

/** "two thousand five hundred" is 2500 to a pilot and to a speech model. Radio digits stay one by one. */
function writeOut(words) {
  const out = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const digit = DIGITS[w] ?? (/^\d$/.test(w) ? w : null);
    if (digit && words[i + 1] === "thousand") {
      const hundreds = DIGITS[words[i + 2]] ?? words[i + 2];
      const more = words[i + 3] === "hundred" && /^\d$/.test(hundreds);
      out.push(...digit, ...(more ? `${hundreds}00` : "000"));
      i += more ? 3 : 1;
    } else if (TEENS.includes(w)) out.push(...String(10 + TEENS.indexOf(w)));
    else if (TENS.includes(w)) {
      const next = DIGITS[words[i + 1]];
      const joined = next && next !== "0" && !SMALL.has(words[i + 1]);
      out.push(String(2 + TENS.indexOf(w)), joined ? next : "0");
      if (joined) i++;
    } else if ((w === "point" || w === "decimal") && isDigit(words[i - 1]) && isDigit(words[i + 1])) continue;
    else out.push(w);
  }
  return out;
}

/** Letters that sound alike share one sign, and any run of vowels is one light "a". */
function letters(word) {
  return word
    .replace(/(?<=..)e$/, "")
    .replace(/^kn/, "n")
    .replace(/^wr/, "r")
    .replace(/tch/g, "C")
    .replace(/ch/g, "C")
    .replace(/sh/g, "S")
    .replace(/ph/g, "f")
    .replace(/th/g, "t")
    .replace(/igh/g, "i")
    .replace(/wh/g, "w")
    .replace(/ck|q/g, "k")
    .replace(/dg/g, "j")
    .replace(/c(?=[eiy])/g, "s")
    .replace(/c/g, "k")
    .replace(/x/g, "ks")
    .replace(/z/g, "s")
    .replace(/(?!^)[wh](?![aeiouy])/g, "")
    .replace(/(?!^)y/g, "a")
    .replace(/[aeiou]+/g, "a")
    .replace(/(.)\1+/g, "$1");
}

/** @returns {{ sound: string, weight: number, start: boolean }[]} `start` marks the first sound of a word. */
export function symbols(text) {
  const words = text
    .toLowerCase()
    .replace(/(\d),(?=\d{3}\b)/g, "$1")
    .replace(/(\d)[.\-\s](?=\d)/g, "$1 ")
    .replace(/['’]/g, "")
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  const weight = (sound, i, all) => (sound === "a" ? VOWEL_WEIGHT : sound === "r" && all[i - 1] === "a" && all[i + 1] !== "a" ? SOFT_R_WEIGHT : 1);
  return writeOut(words).flatMap((word) => {
    if (/^\d+$/.test(word)) return [...word].map((d) => ({ sound: d, weight: NUMBER_WEIGHT, start: true }));
    if (DIGITS[word]) return [{ sound: DIGITS[word], weight: SMALL.has(word) ? 1 : NUMBER_WEIGHT, start: true }];
    return [...letters(word)].map((sound, i, all) => ({ sound, weight: weight(sound, i, all), start: i === 0 }));
  });
}

const ALIKE = ["fv", "bp", "bv", "td", "gk", "mn", "sS", "sC", "SC", "Cj", "CT", "rl", "rw", "tC", "dj"];
const alike = new Set(ALIKE.flatMap(([a, b]) => [a + b, b + a]));
// An eight said fast is little more than "ay" or "t": "hawk eight four" gets written as "hockey four".
const faintEight = (a, b) => (a === "8" && (b === "a" || b === "t")) || (b === "8" && (a === "a" || a === "t"));
const isNumber = (s) => s >= "0" && s <= "9";

/** What it costs to hear one sound as another. */
export function difference(a, b) {
  if (a.sound === b.sound) return 0;
  if (faintEight(a.sound, b.sound)) return 1;
  const heaviest = Math.max(a.weight, b.weight);
  if (isNumber(a.sound) || isNumber(b.sound)) return heaviest + (isNumber(a.sound) && isNumber(b.sound) ? 0.5 : 0);
  return alike.has(a.sound + b.sound) ? heaviest * 0.4 : heaviest;
}
