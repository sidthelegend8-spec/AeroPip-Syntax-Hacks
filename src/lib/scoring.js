// Pure answer checking for every question format.

const NUMBER_PATTERN = /^-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/;

export function parseNumber(input) {
  if (typeof input === "number") return Number.isFinite(input) ? input : null;
  if (typeof input !== "string") return null;
  const cleaned = input.trim().replace(/°$/, "");
  if (!NUMBER_PATTERN.test(cleaned)) return null;
  return Number(cleaned.replace(/,/g, ""));
}

export function isResponseComplete(question, response) {
  switch (question.format) {
    case "true-false":
      return typeof response === "boolean";
    case "match":
      return Boolean(response) && question.pairs.every((p) => response[p.id]);
    case "order":
      return Array.isArray(response) && response.length === question.items.length;
    case "numeric":
      return typeof response === "string" ? response.trim() !== "" : typeof response === "number";
    default:
      return response != null && response !== "";
  }
}

export function checkAnswer(question, response) {
  switch (question.format) {
    case "multiple-choice":
    case "scenario":
    case "image-choice":
    case "identify":
      return { correct: response === question.answer };
    case "true-false":
      return { correct: response === question.answer };
    case "match": {
      const pairs = Object.fromEntries(question.pairs.map((p) => [p.id, response?.[p.id] === p.id]));
      return { correct: Object.values(pairs).every(Boolean), pairs };
    }
    case "order": {
      const positions = question.items.map((item, i) => response?.[i] === item.id);
      return { correct: positions.every(Boolean), positions };
    }
    case "numeric": {
      const value = parseNumber(response);
      if (value == null) return { correct: false, invalid: true };
      return { correct: Math.abs(value - question.answer) <= question.tolerance + 1e-9, value };
    }
    default:
      throw new Error(`Unknown question format: ${question.format}`);
  }
}
