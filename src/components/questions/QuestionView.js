"use client";

import { Diagram } from "@/components/diagrams";
import { RichText } from "@/components/ui/RichText";
import { FORMAT_LABELS } from "./answer-text";
import { ChoiceQuestion } from "./ChoiceQuestion";
import { IdentifyQuestion } from "./IdentifyQuestion";
import { MatchQuestion } from "./MatchQuestion";
import { NumericQuestion } from "./NumericQuestion";
import { OrderQuestion } from "./OrderQuestion";
import { TrueFalseQuestion } from "./TrueFalseQuestion";

const INPUTS = {
  "multiple-choice": ChoiceQuestion,
  scenario: ChoiceQuestion,
  "image-choice": ChoiceQuestion,
  "true-false": TrueFalseQuestion,
  match: MatchQuestion,
  order: OrderQuestion,
  numeric: NumericQuestion,
  identify: IdentifyQuestion,
};

/** Prompt, optional scenario or diagram, and the answer input for any question format. */
export function QuestionView({ question, response, onChange, result, seedKey, onSubmit, eyebrow }) {
  const Input = INPUTS[question.format];
  const showVisual = question.visual && question.format !== "identify";
  return (
    <section aria-labelledby={`${question.id}-prompt`} className="grid gap-5">
      <div>
        <p className="font-display text-sm font-medium text-link">
          {eyebrow ?? FORMAT_LABELS[question.format]}
        </p>
        {question.format === "scenario" && (
          <div className="mt-3 rounded-card border-l-4 border-warn bg-warn-bg/70 px-5 py-4">
            <p className="font-display text-sm font-medium text-warn">Scenario</p>
            <RichText text={question.scenario} className="mt-1.5 leading-relaxed text-ink" />
          </div>
        )}
        <h2 id={`${question.id}-prompt`} className="mt-3 text-[1.45rem] font-semibold leading-tight text-ink sm:text-[1.65rem]">
          {question.prompt}
        </h2>
      </div>

      {showVisual && (
        <figure className="mx-auto w-full max-w-md rounded-card bg-card p-3 ring-1 ring-hair sm:p-5">
          <Diagram name={question.visual.name} props={question.visual.props} alt={question.visual.alt} />
        </figure>
      )}

      <Input question={question} response={response} onChange={onChange} result={result} seedKey={seedKey} onSubmit={onSubmit} />
    </section>
  );
}
