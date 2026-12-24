"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Timer, X } from "@/components/icons";
import { useProgress } from "@/components/providers/ProgressProvider";
import { FeedbackPanel } from "@/components/questions/FeedbackPanel";
import { QuestionView } from "@/components/questions/QuestionView";
import { QuestionReportButton } from "@/components/reports/ReportButtons";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { TaxiBar } from "@/components/ui/TaxiBar";
import { newId } from "@/lib/progress/events";
import { PRACTICE_SIZES, TIMED_SECONDS, buildPracticeSet, hashSeed } from "@/lib/practice";
import { PRACTICE_MODE_INFO } from "@/lib/practice-modes";
import { checkAnswer, isResponseComplete } from "@/lib/scoring";
import { PracticeResults } from "./PracticeResults";

const VALID_MODES = Object.keys(PRACTICE_MODE_INFO);

export function PracticeSession({ pool }) {
  const params = useSearchParams();
  const { bfcacheId } = useRouter();
  const mode = VALID_MODES.includes(params.get("mode")) ? params.get("mode") : "mixed";
  const subjectId = params.get("subject") || undefined;
  const lessonId = params.get("lesson") || undefined;
  const [run, setRun] = useState(0);
  const { status, retryLoad } = useProgress();

  if (status === "loading") return <SessionSkeleton />;
  if (status === "error") {
    return (
      <Centered title="We couldn't load your progress">
        <Button onClick={retryLoad}>Try again</Button>
      </Centered>
    );
  }
  return (
    <SessionRun
      key={`${bfcacheId}:${run}:${mode}:${subjectId}:${lessonId}`}
      pool={pool}
      mode={mode}
      subjectId={subjectId}
      lessonId={lessonId}
      onRestart={() => setRun((n) => n + 1)}
    />
  );
}

function SessionRun({ pool, mode, subjectId, lessonId, onRestart }) {
  const router = useRouter();
  const { progress, catalog, actions } = useProgress();
  const [stage] = useState(progress.tally?.stage);
  const timed = mode === "timed";
  const [session] = useState(() => ({ id: newId(), startedAt: Date.now() }));
  const [items] = useState(() =>
    buildPracticeSet({
      mode,
      subjectId,
      lessonId,
      count: timed ? PRACTICE_SIZES.timed : PRACTICE_SIZES.standard,
      pool,
      reviewQueue: progress.reviewQueue,
      weakConcepts: progress.weakConcepts,
      seed: hashSeed(session.id),
    }),
  );
  const [index, setIndex] = useState(0);
  const [response, setResponse] = useState(null);
  const [result, setResult] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [inputError, setInputError] = useState(null);
  const [confirmExit, setConfirmExit] = useState(false);
  const [summary, setSummary] = useState(null);
  const [remaining, setRemaining] = useState(TIMED_SECONDS);
  const finishing = useRef(false);
  const answersRef = useRef(answers);
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const context = mode === "review" ? "review" : "practice";
  const item = items[index];
  const canCheck = item && !result && isResponseComplete(item.question, response);

  const finish = useCallback(
    async (finalAnswers, timedOut = false) => {
      if (finishing.current) return;
      finishing.current = true;
      const byConcept = {};
      const byLesson = {};
      items.forEach((it, i) => {
        const correct = finalAnswers[i]?.correct ? 1 : 0;
        for (const c of it.question.conceptIds) {
          byConcept[c] ??= { correct: 0, total: 0 };
          byConcept[c].correct += correct;
          byConcept[c].total += 1;
        }
        byLesson[it.lessonId] ??= { correct: 0, total: 0 };
        byLesson[it.lessonId].correct += correct;
        byLesson[it.lessonId].total += 1;
      });
      const correct = finalAnswers.filter((a) => a?.correct).length;
      const outcome = await actions.completePractice({
        sessionId: session.id,
        mode,
        scope: { subjectId, lessonId },
        total: items.length,
        correct,
        durationSec: (Date.now() - session.startedAt) / 1000,
        timed,
        timedOut,
        byConcept,
        byLesson,
      });
      setSummary({ ...outcome, answers: finalAnswers, byConcept, byLesson, correct, total: items.length, timedOut });
    },
    [actions, items, lessonId, mode, session, subjectId, timed],
  );

  useEffect(() => {
    if (!timed || summary) return undefined;
    const id = setInterval(() => {
      const left = TIMED_SECONDS - Math.floor((Date.now() - session.startedAt) / 1000);
      setRemaining(Math.max(0, left));
      if (left <= 0) {
        clearInterval(id);
        finish(answersRef.current, true);
      }
    }, 500);
    return () => clearInterval(id);
  }, [timed, summary, session.startedAt, finish]);

  const record = (correct) => {
    actions.recordAnswer({
      questionId: item.question.id,
      lessonId: item.lessonId,
      subjectId: item.subjectId,
      conceptIds: item.question.conceptIds,
      correct,
      context,
      sessionId: session.id,
    });
  };

  const goNext = (nextAnswers) => {
    if (index + 1 >= items.length) {
      finish(nextAnswers);
      return;
    }
    setIndex(index + 1);
    setResponse(null);
    setResult(null);
    setInputError(null);
    window.scrollTo({ top: 0 });
  };

  const check = () => {
    if (!canCheck) return;
    const verdict = checkAnswer(item.question, response);
    if (verdict.invalid) {
      setInputError("Enter a number using digits, like 45 or 4.5.");
      return;
    }
    record(verdict.correct);
    const nextAnswers = [...answers];
    nextAnswers[index] = { correct: verdict.correct, response };
    setAnswers(nextAnswers);
    if (timed) goNext(nextAnswers);
    else setResult(verdict);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Enter" || confirmExit || summary || document.querySelector("dialog[open]")) return;
      if (document.activeElement && document.activeElement !== document.body) return;
      e.preventDefault();
      if (result) goNext(answers);
      else check();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (summary) {
    return <PracticeResults mode={mode} items={items} summary={summary} catalog={catalog} onRestart={onRestart} scope={{ subjectId, lessonId }} />;
  }

  if (items.length === 0) {
    const empty = {
      review: ["No mistakes to review", "You're all caught up. Questions you miss will appear here until you answer them correctly in a later session."],
      weak: ["No weak areas yet", "Answer a few lesson or practice questions first. Concepts below the Mastered level will show up here."],
    }[mode] ?? ["No questions found", "This practice set has no questions. Pick another mode from the practice center."];
    return (
      <Centered title={empty[0]} body={empty[1]}>
        <Button href="/practice">Back to practice center</Button>
      </Centered>
    );
  }

  const mm = Math.floor(remaining / 60);
  const ss = String(remaining % 60).padStart(2, "0");
  const scopeTitle = lessonId
    ? catalog.subjects.flatMap((s) => s.lessons).find((l) => l.id === lessonId)?.title
    : subjectId
      ? catalog.subjects.find((s) => s.id === subjectId)?.title
      : null;

  return (
    <div className="flex min-h-dvh flex-col bg-ground">
      <header className="sticky top-(--strip) z-20 border-b border-hair bg-ground">
        <div className="mx-auto flex h-16 max-w-3xl items-center gap-4 px-4 sm:px-6">
          <button type="button" onClick={() => setConfirmExit(true)} className="grid h-11 w-11 shrink-0 place-items-center rounded-button text-soft hover:bg-key hover:text-ink" aria-label="Exit practice">
            <X aria-hidden="true" className="h-6 w-6" />
          </button>
          <TaxiBar value={index + (result ? 1 : 0)} max={items.length} label="Practice progress" stage={stage} />
          {timed ? (
            <span
              role="timer"
              aria-label={`${mm} minutes ${ss} seconds remaining`}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-chip px-3 py-1.5 tabular text-sm font-bold ${remaining <= 60 ? "bg-bad text-on-bad" : "bg-card text-ink"}`}
            >
              <Timer aria-hidden="true" className="h-4 w-4" />
              {mm}:{ss}
            </span>
          ) : (
            <span className="shrink-0 tabular text-sm font-bold text-soft">
              {index + 1}/{items.length}
            </span>
          )}
        </div>
      </header>

      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-4 pb-10 pt-6 sm:px-6 sm:pt-10">
          <p className="mb-5 font-display text-sm font-medium text-muted">
            {PRACTICE_MODE_INFO[mode].title}
            {scopeTitle ? ` · ${scopeTitle}` : ""} · Question {index + 1} of {items.length}
          </p>
          <QuestionView key={item.question.id} question={item.question} response={response} onChange={setResponse} result={result} seedKey={session.id} onSubmit={check} />
          {inputError && (
            <p role="alert" className="mt-3 text-sm font-medium text-bad">
              {inputError}
            </p>
          )}
        </div>
      </main>

      <div className="sticky bottom-0 z-20 pb-safe">
        {timed ? (
          <div className="border-t border-hair bg-rail">
            <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4 sm:px-6 sm:py-5">
              <QuestionReportButton key={item.question.id} questionId={item.question.id} />
              <p className="hidden text-sm text-soft sm:block">Answers are revealed on the results screen.</p>
              <Button size="lg" className="w-full sm:w-auto sm:min-w-48" disabled={!canCheck} onClick={check}>
                {index + 1 >= items.length ? "Submit and finish" : "Submit answer"}
              </Button>
            </div>
          </div>
        ) : (
          <FeedbackPanel
            question={item.question}
            result={result}
            canCheck={canCheck}
            onCheck={check}
            onContinue={() => goNext(answers)}
            continueLabel={index + 1 >= items.length ? "See results" : "Next question"}
            missNote={mode === "review" ? "It stays on your review list for now. Get it right in a later session to clear it." : "Added to your review list."}
          />
        )}
      </div>

      <Dialog
        open={confirmExit}
        onClose={() => setConfirmExit(false)}
        title="End this practice set?"
        description="Answers you've already submitted still count toward mastery and your review list, but the set won't be scored or earn XP."
        actions={
          <>
            <Button variant="secondary" onClick={() => setConfirmExit(false)}>
              Keep going
            </Button>
            <Button variant="dark" onClick={() => router.push("/practice")}>
              End set
            </Button>
          </>
        }
      />
    </div>
  );
}

function Centered({ title, body, children }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-ground px-4">
      <div className="w-full max-w-md rounded-card bg-card p-8 text-center shadow-card">
        <h1 className="text-2xl font-semibold text-ink">{title}</h1>
        {body && <p className="mt-2 text-soft">{body}</p>}
        <div className="mt-6 flex flex-col gap-3">{children}</div>
      </div>
    </main>
  );
}

export function SessionSkeleton() {
  return (
    <div className="min-h-dvh animate-breathe bg-ground" aria-busy="true" aria-label="Loading practice">
      <div className="mx-auto flex h-16 max-w-3xl items-center gap-4 px-6">
        <div className="h-8 w-8 rounded-chip bg-shape" />
        <div className="h-3 flex-1 rounded-chip bg-well" />
      </div>
      <div className="mx-auto mt-10 max-w-3xl px-6">
        <div className="h-9 w-3/4 rounded-lg bg-shape" />
        <div className="mt-6 grid gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-14 rounded-control bg-card ring-1 ring-hair" />
          ))}
        </div>
      </div>
    </div>
  );
}
