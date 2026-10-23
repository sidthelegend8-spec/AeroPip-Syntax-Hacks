"use client";

import { useEffect, useMemo } from "react";
import { Check, X } from "lucide-react";
import { hashSeed, seededShuffle } from "@/lib/practice";

/** Multiple-choice, scenario and image-choice questions share this option list. */
export function ChoiceQuestion({ question, response, onChange, result, seedKey }) {
  const options = useMemo(
    () => seededShuffle(question.options, hashSeed(`${seedKey}:${question.id}`)),
    [question.options, question.id, seedKey],
  );
  const locked = Boolean(result);

  useEffect(() => {
    if (locked) return undefined;
    const onKey = (e) => {
      if (e.target.closest?.("input, textarea, select") || e.metaKey || e.ctrlKey || e.altKey) return;
      const n = Number(e.key);
      if (n >= 1 && n <= options.length) {
        e.preventDefault();
        onChange(options[n - 1].id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [locked, options, onChange]);

  return (
    <div role="radiogroup" aria-label="Answer choices" className="grid gap-3">
      {options.map((option, i) => {
        const selected = response === option.id;
        const isAnswer = option.id === question.answer;
        let state = selected ? "selected" : "idle";
        if (locked) state = isAnswer ? "correct" : selected ? "wrong" : "muted";
        return (
          <div key={option.id}>
            <OptionButton
              index={i}
              state={state}
              selected={selected}
              disabled={locked}
              onClick={() => onChange(option.id)}
            >
              {option.text}
            </OptionButton>
            {locked && selected && !isAnswer && option.feedback && (
              <p className="mt-2 rounded-control bg-alert-soft px-4 py-2.5 text-sm text-navy">
                <span className="font-semibold">Why not: </span>
                {option.feedback}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

const optionStyles = {
  idle: "bg-white ring-line-strong hover:ring-sky hover:bg-sky-soft/40",
  selected: "bg-sky-soft ring-2 ring-sky",
  correct: "bg-success-soft ring-2 ring-success",
  wrong: "bg-alert-soft ring-2 ring-alert",
  muted: "bg-white ring-line opacity-70",
};

export function OptionButton({ index, state, selected, disabled, onClick, children, role = "radio" }) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={role === "radio" ? selected : undefined}
      aria-pressed={role === "button" ? selected : undefined}
      disabled={disabled}
      onClick={onClick}
      className={`group flex min-h-14 w-full items-center gap-4 rounded-control px-4 py-3 text-left ring-1 ring-inset transition-[background-color,box-shadow] duration-150 disabled:cursor-default ${optionStyles[state]}`}
    >
      <span
        aria-hidden="true"
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg font-mono text-sm font-bold ${
          state === "correct"
            ? "bg-success text-white"
            : state === "wrong"
              ? "bg-alert text-white"
              : state === "selected"
                ? "bg-sky text-navy"
                : "bg-mist text-ink-soft"
        }`}
      >
        {state === "correct" ? <Check className="h-4 w-4" /> : state === "wrong" ? <X className="h-4 w-4" /> : index + 1}
      </span>
      <span className="flex-1 text-[1.02rem] leading-snug text-navy">{children}</span>
      {state === "correct" && <span className="sr-only">(correct answer)</span>}
      {state === "wrong" && <span className="sr-only">(your answer, incorrect)</span>}
    </button>
  );
}
