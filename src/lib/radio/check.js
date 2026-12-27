/*
 * Grades one radio call. Pure: an exchange plus the phrase ids sent, in the order they were tapped.
 * Order only counts for a phrase that has to open or close the call, because real pilots vary the rest.
 */
export function checkCall(exchange, sentIds) {
  const { needs = [], helps = [], wrong = [], extras = [], opens, closes } = exchange;
  const phrase = (id) => exchange.phrases.find((p) => p.id === id)?.text;
  const sentFrom = (ids) => sentIds.find((id) => ids.includes(id));

  const slips = wrong.filter((w) => sentIds.includes(w.id));
  const covered = slips.map((w) => w.covers);
  const missing = needs.filter((n) => !sentFrom(n.any) && !covered.includes(n.key));
  const misplaced = [
    opens && sentIds.includes(opens.id) && sentIds[0] !== opens.id && opens,
    closes && sentIds.includes(closes.id) && sentIds.at(-1) !== closes.id && closes,
  ].filter(Boolean);

  const marks = [
    ...slips.map((w) => ({ kind: "fix", phrase: phrase(w.id), text: w.why })),
    ...missing.map((n) => ({ kind: "fix", text: n.missing })),
    ...misplaced.map((m) => ({ kind: "fix", phrase: phrase(m.id), text: m.why })),
    ...needs.filter((n) => sentFrom(n.any)).map((n) => ({ kind: "ok", phrase: phrase(sentFrom(n.any)), text: n.ok })),
    ...helps.flatMap((h) => {
      const id = sentFrom(h.any);
      if (id) return [{ kind: "ok", phrase: phrase(id), text: h.ok }];
      const covers = h.key && covered.includes(h.key);
      return h.missing && !covers ? [{ kind: "tip", text: h.missing }] : [];
    }),
    ...extras.filter((e) => sentIds.includes(e.id)).map((e) => ({ kind: "tip", phrase: phrase(e.id), text: e.why })),
  ];

  const faults = [...slips, ...missing, ...misplaced];
  const passed = faults.length === 0;
  const reply = (passed ? exchange.success : faults.find((f) => f.reply)?.reply) ?? null;
  const note = (passed ? exchange.successNote : reply ? null : exchange.failNote) ?? null;
  return {
    passed,
    marks,
    reply,
    note,
    // For the debrief: the skills in this call, by the names in content/radio/guide.js.
    good: needs.filter((n) => sentFrom(n.any)).map((n) => n.key),
    missed: [...new Set([...slips.map((w) => w.covers ?? "extra"), ...missing.map((n) => n.key), ...misplaced.map(() => "order")])],
  };
}

/** The call as one sentence, the way it would be spoken. */
export function callText(exchange, ids) {
  const phrases = ids.map((id) => exchange.phrases.find((p) => p.id === id));
  if (phrases.some((p) => p.silent)) return "No call. Stay silent and keep listening.";
  const text = phrases.map((p) => p.text).join(", ");
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
}

export const modelText = (exchange) => callText(exchange, exchange.model);
