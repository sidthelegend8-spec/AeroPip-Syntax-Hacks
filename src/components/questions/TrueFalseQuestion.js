"use client";

import { useEffect } from "react";
import { OptionButton } from "./ChoiceQuestion";

const CHOICES = [
  { value: true, label: "True" },
  { value: false, label: "False" },
];

export function TrueFalseQuestion({ question, response, onChange, result }) {
  const locked = Boolean(result);

  useEffect(() => {
    if (locked) return undefined;
    const onKey = (e) => {
      if (e.target.closest?.("input, textarea, select") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "1" || e.key.toLowerCase() === "t") onChange(true);
      if (e.key === "2" || e.key.toLowerCase() === "f") onChange(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [locked, onChange]);

  return (
    <div role="radiogroup" aria-label="True or false" className="grid gap-3 sm:grid-cols-2">
      {CHOICES.map((c, i) => {
        const selected = response === c.value;
        const isAnswer = question.answer === c.value;
        let state = selected ? "selected" : "idle";
        if (locked) state = isAnswer ? (selected ? "correct" : "missed") : selected ? "wrong" : "muted";
        return (
          <OptionButton key={c.label} index={i} state={state} selected={selected} disabled={locked} onClick={() => onChange(c.value)}>
            <span className="font-display text-lg font-semibold">{c.label}</span>
          </OptionButton>
        );
      })}
    </div>
  );
}
