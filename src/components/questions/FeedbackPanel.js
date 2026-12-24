"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { QuestionReportButton } from "@/components/reports/ReportButtons";
import { Button } from "@/components/ui/Button";
import { DrawnMark } from "@/components/ui/Marks";
import { correctAnswerText } from "./answer-text";

const ENCOURAGEMENT = ["Nicely done.", "Correct.", "That's right.", "Spot on.", "Good reasoning."];

/**
 * The bottom action bar. Before checking it holds the Check button; after checking it slides up
 * with the verdict (icon and words, never color alone), the explanation and Continue.
 */
export function FeedbackPanel({ question, result, canCheck, onCheck, onContinue, continueLabel = "Continue", continueStatus, missNote }) {
  const reduce = useReducedMotion();
  const continueRef = useRef(null);

  useEffect(() => {
    if (result) continueRef.current?.focus({ preventScroll: true });
  }, [result]);

  const tone = !result ? "bg-rail border-hair" : result.correct ? "bg-good-bg border-good/40" : "bg-bad-bg border-bad/40";
  const praise = ENCOURAGEMENT[question.id.length % ENCOURAGEMENT.length];

  return (
    <div className={`border-t transition-colors duration-200 ${tone}`}>
      <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-4 sm:px-6 sm:py-5">
        <AnimatePresence initial={false}>
          {result && (
            <motion.div
              key="verdict"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              role="status"
              aria-live="polite"
              className="flex items-start gap-3"
            >
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-button ${result.correct ? "bg-good text-on-good" : "bg-bad text-on-bad"}`}
                aria-hidden="true"
              >
                <DrawnMark right={result.correct} className="h-6 w-6" />
              </span>
              <div className="min-w-0 flex-1">
                <p className={`font-display text-xl font-bold ${result.correct ? "text-good" : "text-bad"}`}>
                  {result.correct ? praise : "Not quite. Here's the idea."}
                </p>
                {!result.correct && (
                  <p className="mt-1 text-ink">
                    <span className="font-semibold">Correct answer: </span>
                    {correctAnswerText(question)}
                  </p>
                )}
                <p className="mt-1.5 leading-relaxed text-soft">{question.explanation}</p>
                {!result.correct && missNote && <p className="mt-1.5 text-sm text-soft">{missNote}</p>}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="flex items-center justify-between gap-3">
          <QuestionReportButton key={question.id} questionId={question.id} />
          {result ? (
            <Button
              ref={continueRef}
              variant={result.correct ? "success" : "dark"}
              size="lg"
              className="w-full sm:w-auto sm:min-w-48"
              onClick={onContinue}
              status={continueStatus}
              labels={["Saving", "Saved"]}
            >
              {continueLabel}
            </Button>
          ) : (
            <Button size="lg" className="w-full sm:w-auto sm:min-w-48" disabled={!canCheck} onClick={onCheck}>
              Check
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
