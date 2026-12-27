import { askedWords, words } from "./words";

// Keyword search over our own lessons (BM25). It needs no model, and README.md says how fast it was in our test. When too
// little of the question is found in a section, it returns nothing, and Flare says it could not find an answer.

export const SEARCH = {
  most: 4, // sections returned at most
  covered: 0.6, // share of the question, weighted by how rare its words are, that one paragraph and its headings must hold
  near: 0.55, // sections scoring below this share of the best one are left out
  boost: { title: 3, bold: 2, lesson: 1 }, // extra counts for a word in a heading, a defined term or the lesson's name
  defines: { is: 1.6, does: 1.25 }, // a section that says what the asked thing is, or what it does
};
const K = 1.2;
const B = 0.5;

const within = (a, b) => [...a].every((w) => b.has(w));

/**
 * Terms a paragraph explains: bold words that open a sentence, as in "**Drag** is ..." or "A **cold front** forms ...",
 * and words that end one, as in "This is a **stall**". How something is drawn on a chart does not say what it is.
 */
const explained = (text) => [
  ...[...text.matchAll(/\b(?:this is|call this|called|known as) (?:a |an |the )?\*\*([^*]+)\*\*/gi)].map(([, term]) => ({ term: new Set(words(term)), how: "is" })),
  ...[...text.matchAll(/(?:^|[.:!?] )(?:(?:the|a|an) )?\*\*([^*]+)\*\*(?: \([^)]+\))? ((?:is |are )?[a-z]+)/gi)]
    .filter(([, , verb]) => !/ (drawn|shown|marked|printed)$/.test(verb))
    .map(([, term, verb]) => ({ term: new Set(words(term)), how: /^(is |are |means?$)/.test(verb) ? "is" : "does" })),
];

/** One letter added, dropped, changed or swapped with its neighbor. */
function oneTypoApart(a, b) {
  if (Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const [x, y] = [a.slice(i), b.slice(i)];
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}

function entryOf(passage, lessons) {
  const heads = [...words(passage.title), ...words(lessons[passage.lessonId].title), ...words(passage.about ?? "")];
  const bold = passage.text.flatMap((text) => [...text.matchAll(/\*\*(.+?)\*\*/g)].flatMap((m) => words(m[1])));
  const paragraphs = passage.text.map((text) => ({ text, words: new Set([...words(text), ...heads]), own: new Set(words(text)), explains: explained(text) }));
  const counts = new Map();
  const add = (list, times) => list.forEach((w) => counts.set(w, (counts.get(w) ?? 0) + times));
  add(words(passage.title), SEARCH.boost.title);
  add(words(lessons[passage.lessonId].title), SEARCH.boost.lesson);
  add([...passage.text, ...(passage.notes ?? [])].flatMap(words), 1);
  add(bold, SEARCH.boost.bold);
  return { passage, paragraphs, counts, title: new Set(words(passage.title)), prominent: new Set([...heads, ...bold]), length: [...counts.values()].reduce((a, b) => a + b, 0) };
}

/** @param {ReturnType<typeof import("./passages").buildLibrary>} library */
export const createSearch = ({ lessons, passages }) => searchIn(passages.map((passage) => entryOf(passage, lessons)));

const SLICE = 12; // sections read without a break
const nextTurn = () => new Promise((resolve) => setTimeout(resolve));

/** The same, but it lets the page draw and answer taps in between. */
export async function prepareSearch({ lessons, passages }, pause = nextTurn) {
  const entries = [];
  for (const [i, passage] of passages.entries()) {
    if (i > 0 && i % SLICE === 0) await pause();
    entries.push(entryOf(passage, lessons));
  }
  return searchIn(entries);
}

function searchIn(entries) {
  const averageLength = entries.reduce((sum, e) => sum + e.length, 0) / entries.length;
  const found = new Map();
  for (const e of entries) for (const w of e.counts.keys()) found.set(w, (found.get(w) ?? 0) + 1);
  const rarity = (w) => Math.log(1 + (entries.length - (found.get(w) ?? 0) + 0.5) / ((found.get(w) ?? 0) + 0.5));
  const vocabulary = [...found.keys()];

  /** A word our lessons don't have, but for one typo do. Short words are left alone: "hover" is not "cover". */
  const corrected = (w) => (found.has(w) || w.length < 6 ? w : (vocabulary.find((v) => v.length >= 6 && oneTypoApart(w, v)) ?? w));

  return function search(question) {
    const asked = new Set(askedWords(question).map(corrected));
    const weight = [...asked].reduce((sum, w) => sum + rarity(w), 0);
    if (weight === 0) return { passages: [], answer: null };
    const rarest = [...asked].reduce((a, b) => (rarity(b) > rarity(a) ? b : a));
    const share = (set) => [...asked].reduce((sum, w) => sum + (set.has(w) ? rarity(w) : 0), 0) / weight;

    const ranked = entries
      .map((entry) => {
        const covered = Math.max(...entry.paragraphs.map((p) => share(p.words)));
        // A passing mention is no answer: the section must be about the rarest word, or hold every word and be about one.
        const about = entry.prominent.has(rarest) || (covered > 0.999 && [...asked].some((w) => entry.prominent.has(w)));
        if (covered < SEARCH.covered || !about) return null;
        const score = [...asked].reduce((sum, w) => {
          const n = entry.counts.get(w) ?? 0;
          return sum + (rarity(w) * n * (K + 1)) / (n + K * (1 - B + (B * entry.length) / averageLength));
        }, 0);
        const explains = (fits) => entry.paragraphs.find((p) => within(asked, p.words) && p.explains.some((e) => e.term.size > 0 && within(e.term, asked) && fits(e)));
        const is = explains((e) => e.how === "is" && e.term.size === asked.size);
        const does = explains(() => true);
        const best = is ?? does ?? entry.paragraphs.reduce((a, b) => (share(b.own) > share(a.own) ? b : a));
        return { passage: entry.passage, answer: best.text, explains: Boolean(is ?? does) || within(asked, entry.title), score: score * covered * (is ? SEARCH.defines.is : does ? SEARCH.defines.does : 1) };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score);
    const near = ranked.filter((r) => r.score >= ranked[0].score * SEARCH.near).slice(0, SEARCH.most);
    return { passages: near.map((r) => ({ ...r.passage, best: r.answer, explains: r.explains })), answer: near[0]?.answer ?? null };
  };
}
