"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "@/components/icons";
import { Diagram } from "@/components/diagrams";
import { LoadAndBalanceLab } from "@/components/lab/LoadAndBalanceLab";
import { Button } from "@/components/ui/Button";
import { Meter } from "@/components/ui/Meter";
import { Notice } from "@/components/ui/Notice";
import { RichText } from "@/components/ui/RichText";
import { logbook } from "@/components/use-logbook";
import { Question } from "./Question";

const CALLOUTS = {
  example: { kind: "tip", title: "Example" },
  note: { kind: "info", title: "Note" },
  safety: { kind: "warn", title: "Safety" },
  simplified: { kind: "info", title: "Simplified" },
};

function Reading({ step }) {
  return (
    <div className="grid gap-5">
      <h2 className="text-2xl font-semibold leading-snug">{step.title}</h2>
      {step.visual && (
        <div className="rounded-card bg-well p-3 shadow-sunk">
          <Diagram {...step.visual} />
        </div>
      )}
      <div className="grid gap-4 text-lg leading-relaxed text-soft">
        {step.body.map((text) => (
          <RichText key={text} text={text} />
        ))}
      </div>
      {step.callouts?.map(({ kind, text }) => (
        <Notice key={text} {...CALLOUTS[kind]}>
          <RichText text={text} />
        </Notice>
      ))}
      {step.type === "interactive" && <LoadAndBalanceLab />}
    </div>
  );
}

/** The end of a lesson. The review at the end of the course has no practice questions of its own. */
export function Finished({ extra = false, score, practice, next, onPractice }) {
  const more = practice > 0 && !extra;
  return (
    <div className="grid gap-5">
      <h2 className="text-3xl font-semibold">{extra ? "Practice finished" : "Lesson finished"}</h2>
      <p className="text-lg leading-relaxed text-soft">
        {score.right} of {score.tried} questions right on the first try.{score.right < score.tried ? " What you missed is in your debrief." : ""}
      </p>
      <div className="flex flex-wrap gap-3">
        {more && (
          <Button size="lg" onClick={onPractice}>
            {practice} practice questions
          </Button>
        )}
        {next && (
          <Button size="lg" look={more ? "secondary" : "primary"} href={`/lessons/${next.id}`}>
            Next: {next.title}
          </Button>
        )}
        <Button size="lg" look={more || next ? "ghost" : "primary"} href="/debrief">
          See my debrief
        </Button>
      </div>
    </div>
  );
}

/** A lesson, one step at a time. The first try at each question goes in the logbook. */
export function Lesson({ lesson, next }) {
  const [extra, setExtra] = useState(false); // on to the practice questions after the lesson
  const [at, setAt] = useState(0);
  const [score, setScore] = useState({ right: 0, tried: 0 });
  const steps = extra ? lesson.practiceQuestions.map((question) => ({ type: "question", question })) : lesson.steps;
  const step = steps[at];

  const answered = useRef(new Set()); // going back and answering again doesn't count
  const top = useRef(null);
  const moved = useRef(false);
  useEffect(() => {
    if (!moved.current) return;
    top.current.focus({ preventScroll: true });
    top.current.scrollIntoView({ block: "start" });
  }, [at, extra]);

  const go = (to) => {
    moved.current = true;
    setAt(to);
    if (to === steps.length && !extra) logbook.finish("lessons", lesson.id);
  };
  const record = (question, right) => {
    if (answered.current.has(question.id)) return;
    answered.current.add(question.id);
    setScore({ right: score.right + (right ? 1 : 0), tried: score.tried + 1 });
    logbook.addAnswer({ question: question.id, lesson: lesson.id, topics: question.conceptIds, right });
  };

  return (
    <div className="grid gap-7">
      <div ref={top} tabIndex={-1} className="scroll-mt-4 outline-none">
        <Meter value={at} max={steps.length} label={extra ? "Practice questions" : "Lesson"} />
        <p className="mt-2 text-sm font-semibold text-soft">{step ? `${extra ? "Practice question" : "Step"} ${at + 1} of ${steps.length}` : "Finished"}</p>
      </div>

      {step?.type === "question" && <Question key={step.question.id} question={step.question} onDone={(right) => record(step.question, right)} onNext={() => go(at + 1)} />}
      {step && step.type !== "question" && <Reading key={step.id} step={step} />}

      {step && (
        <div className="flex flex-wrap items-center gap-3">
          {step.type !== "question" && (
            <Button size="lg" onClick={() => go(at + 1)}>
              Continue <ArrowRight />
            </Button>
          )}
          {at > 0 && (
            <Button look="ghost" onClick={() => go(at - 1)}>
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
          )}
        </div>
      )}

      {!step && (
        <Finished
          extra={extra}
          score={score}
          practice={lesson.practiceQuestions?.length ?? 0}
          next={next}
          onPractice={() => {
            moved.current = true;
            setExtra(true);
            setAt(0);
            setScore({ right: 0, tried: 0 });
          }}
        />
      )}
    </div>
  );
}
