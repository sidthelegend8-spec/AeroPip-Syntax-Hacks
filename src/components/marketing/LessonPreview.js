"use client";

import { useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { FeedbackPanel } from "@/components/questions/FeedbackPanel";
import { QuestionView } from "@/components/questions/QuestionView";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/Progress";
import { checkAnswer, isResponseComplete } from "@/lib/scoring";

/** A real, working question from lesson 1, shown on the landing page. Nothing is saved. */
export function LessonPreview({ question, lessonHref }) {
  const [response, setResponse] = useState(null);
  const [result, setResult] = useState(null);
  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-line bg-cloud shadow-lift">
      <div className="flex items-center gap-4 border-b border-line bg-white px-5 py-3.5">
        <span className="grid h-9 w-9 place-items-center rounded-full text-ink-muted" aria-hidden="true">
          <X className="h-5 w-5" />
        </span>
        <ProgressBar value={result ? 6 : 5} max={9} label="Example lesson progress" size="lg" />
        <span className="font-mono text-xs font-bold text-ink-soft">6/9</span>
      </div>
      <div className="px-5 py-6 sm:px-7">
        <QuestionView question={question} response={response} onChange={setResponse} result={result} seedKey="landing-preview" eyebrow="Lesson 1 · How Airplanes Fly" />
      </div>
      <FeedbackPanel
        question={question}
        result={result}
        canCheck={!result && isResponseComplete(question, response)}
        onCheck={() => setResult(checkAnswer(question, response))}
        onContinue={() => {
          setResponse(null);
          setResult(null);
        }}
        continueLabel="Try it again"
      />
      {result && (
        <div className="border-t border-line bg-white px-5 py-4 text-center">
          <Button href={lessonHref} variant="dark">
            Take the full lesson <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Button>
          <p className="mt-2 text-xs text-ink-muted">This preview doesn&apos;t save anything.</p>
        </div>
      )}
    </div>
  );
}
