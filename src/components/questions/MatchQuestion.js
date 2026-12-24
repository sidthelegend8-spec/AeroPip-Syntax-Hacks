"use client";

import { useMemo, useState } from "react";
import { Check, X } from "@/components/icons";
import { hashSeed, seededShuffle } from "@/lib/practice";

/**
 * Pick a term, then the definition it belongs to. Response maps term pair id -> definition pair id.
 * Every control is a button, so the whole interaction works by keyboard and touch.
 */
export function MatchQuestion({ question, response, onChange, result, seedKey }) {
  const [activeTerm, setActiveTerm] = useState(null);
  const locked = Boolean(result);
  const value = response ?? {};
  const definitions = useMemo(
    () => seededShuffle(question.pairs, hashSeed(`${seedKey}:${question.id}:defs`)),
    [question.pairs, question.id, seedKey],
  );
  const termNumber = Object.fromEntries(question.pairs.map((p, i) => [p.id, i + 1]));
  const termForDefinition = Object.fromEntries(Object.entries(value).map(([term, def]) => [def, term]));

  const chooseDefinition = (defId) => {
    if (locked) return;
    const next = { ...value };
    const existingTerm = termForDefinition[defId];
    if (!activeTerm) {
      if (existingTerm) delete next[existingTerm];
      onChange(next);
      return;
    }
    if (existingTerm) delete next[existingTerm];
    next[activeTerm] = defId;
    onChange(next);
    const nextFree = question.pairs.find((p) => !next[p.id]);
    setActiveTerm(nextFree?.id ?? null);
  };

  return (
    <div className="grid gap-5">
      <div>
        <p id={`${question.id}-terms`} className="font-display text-sm font-medium text-muted">
          1. Pick a term
        </p>
        <div role="group" aria-labelledby={`${question.id}-terms`} className="mt-2 flex flex-wrap gap-2">
          {question.pairs.map((p) => {
            const assigned = Boolean(value[p.id]);
            const active = activeTerm === p.id;
            const verdict = locked ? result.pairs?.[p.id] : null;
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={active}
                disabled={locked}
                onClick={() => setActiveTerm(p.id)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-chip px-4 py-2 font-medium ring-1 ring-inset transition-colors ${
                  locked
                    ? verdict
                      ? "bg-good-bg ring-good text-ink"
                      : "bg-bad-bg ring-bad text-ink"
                    : active
                      ? "bg-sign ring-sign text-on-sign"
                      : assigned
                        ? "bg-card text-ink ring-ink"
                        : "bg-card text-ink ring-rim hover:ring-sign"
                }`}
              >
                <span aria-hidden="true" className="font-mono text-xs font-bold opacity-80">
                  {termNumber[p.id]}
                </span>
                {p.term}
                {locked && (verdict ? <Check aria-label="matched correctly" className="h-4 w-4 text-good" /> : <X aria-label="matched incorrectly" className="h-4 w-4 text-bad" />)}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p id={`${question.id}-defs`} className="font-display text-sm font-medium text-muted">
          2. {activeTerm ? `Choose the description for "${question.pairs.find((p) => p.id === activeTerm)?.term}"` : "Then choose its description"}
        </p>
        <ul aria-labelledby={`${question.id}-defs`} className="mt-2 grid gap-2">
          {definitions.map((d) => {
            const term = termForDefinition[d.id];
            const termText = term ? question.pairs.find((p) => p.id === term)?.term : null;
            return (
              <li key={d.id}>
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => chooseDefinition(d.id)}
                  aria-label={`${d.definition}${termText ? `. Matched with ${termText}` : ". Not matched yet"}`}
                  className={`flex min-h-14 w-full items-center gap-3 rounded-control px-4 py-3 text-left ring-1 ring-inset transition-colors disabled:cursor-default ${
                    term ? "bg-card ring-ink" : activeTerm ? "bg-card ring-sign hover:bg-key/50" : "bg-card ring-rim"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`grid h-8 min-w-8 shrink-0 place-items-center rounded-lg px-2 font-mono text-xs font-bold ${
                      term ? "bg-card text-ink" : "bg-key text-muted"
                    }`}
                  >
                    {term ? termNumber[term] : "?"}
                  </span>
                  <span className="flex-1 leading-snug text-ink">{d.definition}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
