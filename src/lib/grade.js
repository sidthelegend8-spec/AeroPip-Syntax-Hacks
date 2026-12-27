// Checks an answer to a lesson question. What an answer looks like depends on the format:
//   multiple-choice, scenario, identify: the id of the choice      true-false: a boolean
//   numeric: what was typed      order: the ids in their order      match: { [term id]: definition id }

/** The one number in a text like "1,210 ft", or null. */
export function readNumber(text) {
  const found = String(text ?? "").replace(/(\d),(?=\d{3})/g, "$1").replace(/\u2212/g, "-").match(/-?\d*\.?\d+/g);
  return found?.length === 1 ? Number(found[0]) : null;
}

export function isRight(question, answer) {
  switch (question.format) {
    case "numeric": {
      const number = readNumber(answer);
      return number !== null && Math.abs(number - question.answer) <= (question.tolerance ?? 0) + 1e-9;
    }
    case "order":
      return question.items.every((item, i) => item.id === answer[i]);
    case "match":
      return question.pairs.every((pair) => answer[pair.id] === pair.id);
    default:
      return answer === question.answer;
  }
}

/** Is there enough to check? */
export function isComplete(question, answer) {
  if (question.format === "numeric") return readNumber(answer) !== null;
  if (question.format === "match") return question.pairs.every((pair) => answer?.[pair.id]);
  return answer !== undefined && answer !== null;
}

const inWords = (id) => id.charAt(0).toUpperCase() + id.slice(1).replaceAll("-", " ");

export function answerText(question) {
  switch (question.format) {
    case "true-false":
      return question.answer ? "True" : "False";
    case "numeric":
      return `${question.answer.toLocaleString("en-US", { maximumFractionDigits: 4 })} ${question.unit ?? ""}`.trim();
    case "order":
      return question.items.map((item) => item.text).join(", then ");
    case "match":
      return question.pairs.map((pair) => `${pair.term}: ${pair.definition}`).join(". ");
    case "identify":
      return inWords(question.answer);
    default:
      return question.options.find((option) => option.id === question.answer).text;
  }
}

/** A mixed order that depends only on the seed, so the server and the browser draw the same page. */
export function shuffled(items, seed) {
  let state = [...seed].reduce((sum, letter) => (sum * 31 + letter.codePointAt(0)) >>> 0, 7);
  const next = (below) => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return Math.floor((state / 2 ** 32) * below);
  };
  const mixed = [...items];
  for (let i = mixed.length - 1; i > 0; i--) {
    const j = next(i + 1);
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  return mixed.every((item, i) => item === items[i]) ? [...mixed.slice(1), mixed[0]] : mixed;
}
