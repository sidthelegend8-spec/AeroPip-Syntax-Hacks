"use client";

import { useEffect, useMemo } from "react";
import { DrawnMark } from "@/components/ui/Marks";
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
        if (locked) state = isAnswer ? (selected ? "correct" : "missed") : selected ? "wrong" : "muted";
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
              <p className="mt-2 rounded-control bg-bad-bg px-4 py-2.5 text-sm text-ink">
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
  idle: "bg-key shadow-card hover:bg-shape active:translate-y-0.5 active:shadow-none",
  selected: "translate-y-0.5 bg-key ring-2 ring-inset ring-sign",
  correct: "translate-y-0.5 bg-good-bg ring-2 ring-inset ring-good",
  missed: "translate-y-0.5 animate-light-up bg-good-bg ring-2 ring-inset ring-good", // the right answer, after a wrong one
  wrong: "animate-shake bg-bad-bg ring-2 ring-inset ring-bad",
  muted: "bg-card text-muted ring-1 ring-inset ring-hair",
};

export function OptionButton({ index, state, selected, disabled, onClick, children, role = "radio" }) {
  const right = state === "correct" || state === "missed";
  return (
    <button
      type="button"
      role={role}
      aria-checked={role === "radio" ? selected : undefined}
      aria-pressed={role === "button" ? selected : undefined}
      disabled={disabled}
      onClick={onClick}
      className={`group flex min-h-14 w-full items-center gap-4 rounded-control px-4 py-3 text-left text-ink transition-[transform,background-color,box-shadow] duration-100 disabled:cursor-default ${optionStyles[state]}`}
    >
      <span
        aria-hidden="true"
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-chip text-sm font-semibold tabular ${
          right
            ? "bg-good text-on-good"
            : state === "wrong"
              ? "bg-bad text-on-bad"
              : state === "selected"
                ? "bg-sign text-on-sign"
                : "bg-well text-soft shadow-sunk"
        }`}
      >
        {right || state === "wrong" ? <DrawnMark right={right} /> : index + 1}
      </span>
      <span className="flex-1 text-[1.02rem] leading-snug">{children}</span>
      {right && <span className="sr-only">(correct answer)</span>}
      {state === "wrong" && <span className="sr-only">(your answer, incorrect)</span>}
    </button>
  );
}
