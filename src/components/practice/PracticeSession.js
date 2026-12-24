"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Timer, X } from "lucide-react";
import { useProgress } from "@/components/providers/ProgressProvider";
import { FeedbackPanel } from "@/components/questions/FeedbackPanel";
import { QuestionView } from "@/components/questions/QuestionView";
import { QuestionReportButton } from "@/components/reports/ReportButtons";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ProgressBar } from "@/components/ui/Progress";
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
    <div className="flex min-h-dvh flex-col bg-cloud">
      <header className="sticky top-0 z-20 border-b border-line bg-cloud/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-3xl items-center gap-4 px-4 sm:px-6">
          <button type="button" onClick={() => setConfirmExit(true)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-mist hover:text-navy" aria-label="Exit practice">
            <X aria-hidden="true" className="h-6 w-6" />
          </button>
          <ProgressBar value={index + (result ? 1 : 0)} max={items.length} label="Practice progress" size="lg" />
          {timed ? (
            <span
              role="timer"
              aria-label={`${mm} minutes ${ss} seconds remaining`}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-sm font-bold tabular ${remaining <= 60 ? "bg-alert text-white" : "bg-navy text-cloud"}`}
            >
              <Timer aria-hidden="true" className="h-4 w-4" />
              {mm}:{ss}
            </span>
          ) : (
            <span className="shrink-0 font-mono text-sm font-bold text-ink-soft tabular">
              {index + 1}/{items.length}
            </span>
          )}
        </div>
      </header>

      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-4 pb-10 pt-6 sm:px-6 sm:pt-10">
          <p className="mb-5 font-display text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
            {PRACTICE_MODE_INFO[mode].title}
            {scopeTitle ? ` · ${scopeTitle}` : ""} · Question {index + 1} of {items.length}
          </p>
          <QuestionView key={item.question.id} question={item.question} response={response} onChange={setResponse} result={result} seedKey={session.id} onSubmit={check} />
          {inputError && (
            <p role="alert" className="mt-3 text-sm font-medium text-alert">
              {inputError}
            </p>
          )}
        </div>
      </main>

      <div className="sticky bottom-0 z-20 pb-safe">
        {timed ? (
          <div className="border-t border-line bg-white">
            <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4 sm:px-6 sm:py-5">
              <QuestionReportButton key={item.question.id} questionId={item.question.id} />
              <p className="hidden text-sm text-ink-soft sm:block">Answers are revealed on the results screen.</p>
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
    <main className="grid min-h-dvh place-items-center bg-cloud px-4">
      <div className="w-full max-w-md rounded-card border border-line bg-white p-8 text-center shadow-card">
        <h1 className="text-2xl font-semibold text-navy">{title}</h1>
        {body && <p className="mt-2 text-ink-soft">{body}</p>}
        <div className="mt-6 flex flex-col gap-3">{children}</div>
      </div>
    </main>
  );
}

export function SessionSkeleton() {
  return (
    <div className="min-h-dvh animate-pulse bg-cloud" aria-busy="true" aria-label="Loading practice">
      <div className="mx-auto flex h-16 max-w-3xl items-center gap-4 px-6">
        <div className="h-8 w-8 rounded-full bg-line" />
        <div className="h-3 flex-1 rounded-full bg-line" />
      </div>
      <div className="mx-auto mt-10 max-w-3xl px-6">
        <div className="h-9 w-3/4 rounded-lg bg-line" />
        <div className="mt-6 grid gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-14 rounded-control bg-white ring-1 ring-line" />
          ))}
        </div>
      </div>
    </div>
  );
}
