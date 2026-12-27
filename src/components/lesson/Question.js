"use client";

import { useId, useState } from "react";
import { ArrowRight, Check, MoveDown, MoveUp, X } from "@/components/icons";
import { Diagram } from "@/components/diagrams";
import { Button } from "@/components/ui/Button";
import { answerText, isComplete, isRight, shuffled } from "@/lib/grade";

/** One question of any format. `onDone(right)` runs once, when the first answer is checked, and `onNext` moves on. */
export function Question({ question, onDone, onNext, nextLabel = "Continue" }) {
  const [answer, setAnswer] = useState(() => (question.format === "order" ? shuffled(question.items, question.id).map((item) => item.id) : question.format === "match" ? {} : undefined));
  const [checked, setChecked] = useState(false);
  const id = useId();
  const right = checked && isRight(question, answer);
  const Fields = FORMATS[question.format];
  const picked = question.options?.find((option) => option.id === answer);

  const check = (event) => {
    event.preventDefault();
    if (checked) return onNext();
    if (!isComplete(question, answer)) return;
    setChecked(true);
    onDone(isRight(question, answer));
  };

  return (
    <form onSubmit={check} className="grid gap-5">
      {question.scenario && <p className="rounded-control bg-card p-4 leading-relaxed text-soft shadow-card">{question.scenario}</p>}
      <h2 id={id} className="text-2xl font-semibold leading-snug">
        {question.prompt}
      </h2>
      {question.visual && question.format !== "identify" && (
        <div className="rounded-card bg-well p-3 shadow-sunk">
          <Diagram {...question.visual} />
        </div>
      )}
      <Fields question={question} answer={answer} setAnswer={checked ? () => {} : setAnswer} checked={checked} labelledBy={id} />
      <div role="status" className="empty:hidden">
        {checked && (
          <div className={`grid gap-2 rounded-control p-4 leading-relaxed ${right ? "bg-good-bg" : "bg-bad-bg"}`}>
            <p className={`flex items-center gap-2 text-lg font-semibold ${right ? "text-good" : "text-bad"}`}>
              {right ? <Check /> : <X />}
              {right ? "Right" : "Not this time"}
            </p>
            {!right && picked?.feedback && <p>{picked.feedback}</p>}
            {!right && question.format !== "match" && question.format !== "order" && (
              <p>
                Answer: <strong className="font-semibold">{answerText(question)}</strong>
              </p>
            )}
            <p className="text-soft">{question.explanation}</p>
          </div>
        )}
      </div>
      <Button type="submit" size="lg" className="justify-self-start" disabled={!isComplete(question, answer)}>
        {checked ? nextLabel : "Check"} {checked && <ArrowRight />}
      </Button>
    </form>
  );
}

const choiceTone = (checked, isAnswer, picked) =>
  checked && isAnswer ? "bg-good-bg ring-good" : checked && picked ? "bg-bad-bg ring-bad" : picked ? "bg-key ring-sign" : "bg-card ring-hair hover:bg-key";

function Choices({ question, answer, setAnswer, checked, labelledBy }) {
  const options = question.format === "true-false" ? [{ id: true, text: "True" }, { id: false, text: "False" }] : shuffled(question.options, question.id);
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className={question.format === "true-false" ? "grid grid-cols-2 gap-3" : "grid gap-3"}>
      {options.map((option) => (
        <label
          key={String(option.id)}
          className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-control px-4 py-3 font-medium leading-snug ring-2 ring-inset transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-link motion-reduce:transition-none ${choiceTone(
            checked,
            option.id === question.answer,
            option.id === answer,
          )}`}
        >
          <input type="radio" name={question.id} checked={answer === option.id} disabled={checked} onChange={() => setAnswer(option.id)} className="h-5 w-5 shrink-0 accent-sign outline-none" />
          {option.text}
        </label>
      ))}
    </div>
  );
}

function NumberField({ question, answer = "", setAnswer, checked, labelledBy }) {
  return (
    <div className="flex items-center gap-3">
      <input
        type="text"
        inputMode="text"
        autoComplete="off"
        aria-labelledby={labelledBy}
        value={answer}
        readOnly={checked}
        maxLength={24}
        onChange={(event) => setAnswer(event.target.value)}
        className="h-14 w-44 rounded-control px-4 font-mono text-xl font-bold"
      />
      {question.unit && <span className="text-lg font-semibold text-soft">{question.unit}</span>}
    </div>
  );
}

function Picture({ question, answer, setAnswer, checked }) {
  return (
    <div className="rounded-card bg-well p-3 shadow-sunk">
      <Diagram {...question.visual} hotspot={{ selected: answer, answer: checked ? question.answer : undefined, onSelect: setAnswer }} />
    </div>
  );
}

function Order({ question, answer, setAnswer, checked }) {
  const move = (from, to) => {
    const next = [...answer];
    [next[from], next[to]] = [next[to], next[from]];
    setAnswer(next);
  };
  return (
    <ol className="grid gap-2">
      {answer.map((id, i) => {
        const { text } = question.items.find((item) => item.id === id);
        const place = question.items.findIndex((item) => item.id === id);
        return (
          <li key={id} className={`flex items-center gap-3 rounded-control py-1.5 pl-4 pr-1.5 ring-2 ring-inset ${checked ? (place === i ? "bg-good-bg ring-good" : "bg-bad-bg ring-bad") : "bg-card ring-hair"}`}>
            <span className="font-mono font-bold text-link">{i + 1}</span>
            <span className="flex-1 leading-snug">
              {text}
              {checked && place !== i && <span className="block text-sm text-soft">Belongs in place {place + 1}</span>}
            </span>
            {!checked && (
              <span className="flex">
                {[
                  [MoveUp, "up", i - 1],
                  [MoveDown, "down", i + 1],
                ].map(([Icon, way, to]) => (
                  <button key={way} type="button" disabled={!answer[to]} onClick={() => move(i, to)} aria-label={`Move ${way}: ${text}`} className="grid h-11 w-11 place-items-center rounded-button hover:bg-key disabled:text-shape">
                    <Icon />
                  </button>
                ))}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function Match({ question, answer, setAnswer, checked }) {
  const definitions = shuffled(question.pairs, question.id);
  return (
    <ul className="grid gap-3">
      {question.pairs.map(({ id, term, definition }) => {
        const right = answer[id] === id;
        return (
          <li key={id} className={`grid gap-2 rounded-control p-4 ring-2 ring-inset ${checked ? (right ? "bg-good-bg ring-good" : "bg-bad-bg ring-bad") : "bg-card ring-hair"}`}>
            <label htmlFor={`${question.id}-${id}`} className="font-semibold">
              {term}
            </label>
            <select
              id={`${question.id}-${id}`}
              value={answer[id] ?? ""}
              disabled={checked}
              onChange={(event) => setAnswer({ ...answer, [id]: event.target.value })}
              className="min-h-12 w-full rounded-button px-3 disabled:opacity-100"
            >
              <option value="" disabled>
                Choose what fits
              </option>
              {definitions.map((pair) => (
                <option key={pair.id} value={pair.id}>
                  {pair.definition}
                </option>
              ))}
            </select>
            {checked && !right && <p className="text-sm text-soft">Fits: {definition}</p>}
          </li>
        );
      })}
    </ul>
  );
}

const FORMATS = { "multiple-choice": Choices, scenario: Choices, "true-false": Choices, numeric: NumberField, identify: Picture, order: Order, match: Match };
