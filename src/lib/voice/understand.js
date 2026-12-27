import { difference, symbols } from "./sounds";

/*
 * Finds which of a call's phrases were said. A free speech model often writes "Sky hock 4-2 Bravo", but a call only has
 * a handful of possible phrases, right and wrong ones, so the closest-sounding phrase wins.
 *
 * It must never turn a bad guess into a learner's mistake. So it also says when it isn't sure (`ask`):
 *   "nothing"         none of it fits
 *   "rest"            a good part of the call fits no phrase
 *   [id, otherId]     two phrases fit about equally well
 */
const FITS = 0.68; // share of a phrase that must sound right
const ERROR = 1.5; // an error costs more than the sounds it explains
const CLEAR = 1.6; // how much better the best phrase must fit than the next one
const REST = 2.5; // sounds in a row that fit nothing, most of a short word

const weigh = (sounds) => sounds.reduce((sum, s) => sum + s.weight, 0);

/** The best places in what was heard for one phrase: whole words only. */
function places(phrase, heard, before) {
  const cost = [heard.map((s) => (s.start ? 0 : Infinity))];
  cost[0].push(Infinity);
  let row = cost[0].map((c, j) => ({ c, from: j }));
  for (const p of phrase.sounds) {
    const next = [{ c: row[0].c + p.weight, from: row[0].from }];
    for (let j = 1; j <= heard.length; j++) {
      const h = heard[j - 1];
      const ways = [
        { c: row[j - 1].c + difference(p, h), from: row[j - 1].from },
        { c: row[j].c + p.weight, from: row[j].from },
        { c: next[j - 1].c + h.weight, from: next[j - 1].from },
      ];
      next.push(ways.reduce((a, b) => (b.c < a.c ? b : a)));
    }
    row = next;
  }
  const total = weigh(phrase.sounds);
  return row.flatMap(({ c, from }, to) => {
    const wholeWord = to === heard.length || heard[to]?.start;
    const fit = 1 - c / total;
    if (!wholeWord || to <= from || fit < FITS) return [];
    return [{ id: phrase.id, from, to, fit, value: before[to] - before[from] - ERROR * c }];
  });
}

/** The set of phrases, one after the other, that explains the most. `banned` leaves one phrase out of one stretch. */
function bestCover(found, length, banned) {
  const best = Array.from({ length: length + 1 }, () => ({ value: 0, picks: [] }));
  for (let to = 1; to <= length; to++) {
    best[to] = best[to - 1];
    for (const f of found) {
      if (f.to !== to || f.value <= 0) continue;
      if (banned && f.id === banned.id && f.from < banned.to && f.to > banned.from) continue;
      const value = best[f.from].value + f.value;
      if (value > best[to].value) best[to] = { value, picks: [...best[f.from].picks, f] };
    }
  }
  return best[length];
}

function longestRest(picks, heard, before) {
  const edges = [0, ...picks.flatMap((p) => [p.from, p.to]), heard.length];
  let longest = 0;
  for (let i = 0; i < edges.length; i += 2) longest = Math.max(longest, before[edges[i + 1]] - before[edges[i]]);
  return longest;
}

/**
 * @param {{ id: string, text: string, silent?: boolean }[]} phrases what can be said in this call
 * @param {string} text what the speech model wrote down
 * @returns {{ ids: string[], ask: null | "nothing" | "rest" | [string, string] }}
 */
export function understand(phrases, text) {
  const heard = symbols(text);
  const before = [0];
  for (const s of heard) before.push(before.at(-1) + s.weight);

  const found = phrases.filter((p) => !p.silent).flatMap((p) => places({ id: p.id, sounds: symbols(p.text) }, heard, before));
  const cover = bestCover(found, heard.length);
  const ids = [...new Set(cover.picks.map((p) => p.id))];
  if (ids.length === 0) return { ids, ask: "nothing" };

  for (const pick of cover.picks) {
    const other = bestCover(found, heard.length, pick);
    const instead = other.picks.find((p) => p.id !== pick.id && p.from < pick.to && p.to > pick.from);
    if (instead && cover.value - other.value < CLEAR) return { ids, ask: [pick.id, instead.id] };
  }
  return { ids, ask: longestRest(cover.picks, heard, before) >= REST ? "rest" : null };
}
