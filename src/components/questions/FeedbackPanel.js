"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CircleCheck, Lightbulb } from "lucide-react";
import { QuestionReportButton } from "@/components/reports/ReportButtons";
import { Button } from "@/components/ui/Button";
import { correctAnswerText } from "./answer-text";

const ENCOURAGEMENT = ["Nicely done.", "Correct.", "That's right.", "Spot on.", "Good reasoning."];

/**
 * The bottom action bar. Before checking it holds the Check button; after checking it slides up
 * with the verdict (icon and words, never color alone), the explanation and Continue.
 */
export function FeedbackPanel({ question, result, canCheck, onCheck, onContinue, continueLabel = "Continue", missNote }) {
  const reduce = useReducedMotion();
  const continueRef = useRef(null);

  useEffect(() => {
    if (result) continueRef.current?.focus({ preventScroll: true });
  }, [result]);

  const tone = !result ? "bg-white border-line" : result.correct ? "bg-success-soft border-success/40" : "bg-alert-soft border-alert/40";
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
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${result.correct ? "bg-success text-white" : "bg-white text-alert ring-1 ring-alert/40"}`}
                aria-hidden="true"
              >
                {result.correct ? <CircleCheck className="h-6 w-6" /> : <Lightbulb className="h-5 w-5" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className={`font-display text-xl font-bold ${result.correct ? "text-success" : "text-alert"}`}>
                  {result.correct ? praise : "Not quite. Here's the idea."}
                </p>
                {!result.correct && (
                  <p className="mt-1 text-navy">
                    <span className="font-semibold">Correct answer: </span>
                    {correctAnswerText(question)}
                  </p>
                )}
                <p className="mt-1.5 leading-relaxed text-ink-soft">{question.explanation}</p>
                {!result.correct && missNote && <p className="mt-1.5 text-sm text-ink-soft">{missNote}</p>}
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
