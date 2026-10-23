// Human-readable correct answers, used in feedback.

export function targetLabel(id) {
  const text = id.replace(/-/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function correctAnswerText(question) {
  switch (question.format) {
    case "multiple-choice":
    case "scenario":
    case "image-choice":
      return question.options.find((o) => o.id === question.answer)?.text ?? "";
    case "true-false":
      return question.answer ? "True" : "False";
    case "identify":
      return targetLabel(question.answer);
    case "numeric":
      return `${question.answer.toLocaleString("en-US")} ${question.unit}`.trim();
    case "order":
      return question.items.map((item, i) => `${i + 1}. ${item.text}`).join("  ");
    case "match":
      return question.pairs.map((p) => `${p.term}: ${p.definition}`).join(" · ");
    default:
      return "";
  }
}

export const FORMAT_LABELS = {
  "multiple-choice": "Multiple choice",
  scenario: "Scenario",
  "image-choice": "Read the diagram",
  "true-false": "True or false",
  match: "Match",
  identify: "Identify",
  order: "Put in order",
  numeric: "Calculate",
};
