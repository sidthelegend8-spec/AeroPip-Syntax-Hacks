"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Lock, RotateCcw, X } from "@/components/icons";
import { InteractiveWidget } from "@/components/lab/InteractiveWidget";
import { useProgress } from "@/components/providers/ProgressProvider";
import { FeedbackPanel } from "@/components/questions/FeedbackPanel";
import { QuestionView } from "@/components/questions/QuestionView";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { RichText } from "@/components/ui/RichText";
import { TaxiBar } from "@/components/ui/TaxiBar";
import { newId } from "@/lib/progress/events";
import { isLessonUnlocked } from "@/lib/progress/path";
import { checkAnswer, isResponseComplete } from "@/lib/scoring";
import { ConceptStep } from "./ConceptStep";
import { LessonComplete } from "./LessonComplete";

export function LessonPlayer(props) {
  // A fresh visit to a lesson starts a fresh player; back/forward restores it.
  const { bfcacheId } = useRouter();
  return <LessonGate key={bfcacheId} {...props} />;
}

function LessonGate({ lesson, subject, nextLesson }) {
  const { status, progress, drafts, catalog, retryLoad, loadError } = useProgress();
  const [start, setStart] = useState(null); // { draft } once the learner chooses how to begin
  const [summary, setSummary] = useState(null);

  if (status === "loading") return <LessonSkeleton />;
  if (status === "error") {
    return (
      <CenteredMessage title="We couldn't load your progress" body={loadError}>
        <Button onClick={retryLoad}>Try again</Button>
      </CenteredMessage>
    );
  }

  const lessonIds = catalog.subjects.find((s) => s.id === subject.id)?.lessonIds ?? [];
  if (!isLessonUnlocked(lessonIds, progress.completedLessonIds, lesson.id)) {
    const previous = catalog.subjects.find((s) => s.id === subject.id)?.lessons[lessonIds.indexOf(lesson.id) - 1];
    return (
      <CenteredMessage
        icon={<Lock aria-hidden="true" className="mx-auto h-10 w-10 text-muted" />}
        title="This lesson is still locked"
        body={previous ? `Finish "${previous.title}" first. Lessons build on each other, so each one opens when the one before it is done.` : "Finish the earlier lessons first."}
      >
        <Button href={previous ? `/learn/${subject.id}/${previous.id}` : "/learn"}>{previous ? `Go to ${previous.title}` : "Back to Learn"}</Button>
        <Button variant="secondary" href="/learn">
          Back to dashboard
        </Button>
      </CenteredMessage>
    );
  }

  if (summary) {
    return <LessonComplete lesson={lesson} subject={subject} nextLesson={nextLesson} summary={summary} />;
  }

  const draft = drafts[lesson.id];
  if (!start && !draft) {
    // No saved place: start fresh, and remember that choice so the draft this run saves
    // doesn't bring back the resume prompt mid-lesson.
    setStart({ draft: null });
  }
  if (draft && !start) {
    return (
      <CenteredMessage
        icon={<RotateCcw aria-hidden="true" className="mx-auto h-10 w-10 text-link" />}
        title="Pick up where you left off?"
        body={`You were partway through "${lesson.title}". Your answers so far are saved.`}
      >
        <Button onClick={() => setStart({ draft })}>Resume lesson</Button>
        <Button variant="secondary" onClick={() => setStart({ draft: null })}>
          Start over
        </Button>
      </CenteredMessage>
    );
  }

  return <LessonRun lesson={lesson} subject={subject} draft={start?.draft ?? null} onFinish={setSummary} />;
}

function LessonRun({ lesson, subject, draft, onFinish }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const { actions, progress } = useProgress();
  const [stage] = useState(progress?.tally?.stage); // Pip keeps its shape until the lesson ends
  const [session] = useState(() => ({
    sessionId: draft?.sessionId ?? newId(),
    startedAt: draft?.startedAt ?? new Date().toISOString(),
  }));
  const [position, setPosition] = useState(draft?.position ?? 0);
  const [retryIds, setRetryIds] = useState(draft?.retryIds ?? []);
  const [firstTry, setFirstTry] = useState(draft?.firstTry ?? {});
  const [response, setResponse] = useState(null);
  const [result, setResult] = useState(null);
  const [inputError, setInputError] = useState(null);
  const [confirmExit, setConfirmExit] = useState(false);
  const [finishing, setFinishing] = useState(false);

  const questionSteps = useMemo(() => lesson.steps.filter((s) => s.type === "question"), [lesson.steps]);
  const sequence = useMemo(() => {
    const byId = Object.fromEntries(questionSteps.map((s) => [s.question.id, s]));
    return [
      ...lesson.steps.map((s) => ({ ...s, key: s.id ?? s.question.id, retry: false })),
      ...retryIds.map((id) => ({ ...byId[id], key: `${id}-retry`, retry: true })),
    ];
  }, [lesson.steps, questionSteps, retryIds]);

  const step = sequence[Math.min(position, sequence.length - 1)];
  const isQuestion = step.type === "question";
  const canCheck = isQuestion && !result && isResponseComplete(step.question, response);

  const saveDraft = useCallback(
    (next) =>
      actions.saveDraft(lesson.id, {
        sessionId: session.sessionId,
        startedAt: session.startedAt,
        updatedAt: new Date().toISOString(),
        position: next.position,
        retryIds: next.retryIds,
        firstTry: next.firstTry,
      }),
    [actions, lesson.id, session],
  );

  const finish = useCallback(async () => {
    setFinishing(true);
    const total = questionSteps.length;
    const correctFirstTry = questionSteps.filter((s) => firstTry[s.question.id]).length;
    const missedConcepts = [
      ...new Set(questionSteps.filter((s) => firstTry[s.question.id] === false).flatMap((s) => s.question.conceptIds)),
    ];
    const outcome = await actions.completeLesson({
      lessonId: lesson.id,
      subjectId: subject.id,
      sessionId: session.sessionId,
      correctFirstTry,
      total,
    });
    onFinish({
      ...outcome,
      correctFirstTry,
      total,
      missedConcepts,
      durationSec: Math.round((Date.now() - new Date(session.startedAt).getTime()) / 1000),
    });
  }, [actions, firstTry, lesson.id, onFinish, questionSteps, session, subject.id]);

  const advance = useCallback(() => {
    const next = position + 1;
    if (next >= sequence.length) {
      finish();
      return;
    }
    setPosition(next);
    setResponse(null);
    setResult(null);
    setInputError(null);
    if (!isQuestion) saveDraft({ position: next, retryIds, firstTry });
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }, [finish, firstTry, isQuestion, position, reduce, retryIds, saveDraft, sequence.length]);

  const check = useCallback(() => {
    if (!canCheck) return;
    const q = step.question;
    const verdict = checkAnswer(q, response);
    if (verdict.invalid) {
      setInputError("Enter a number using digits, like 45 or 4.5.");
      return;
    }
    setResult(verdict);
    actions.recordAnswer({
      questionId: q.id,
      lessonId: lesson.id,
      subjectId: subject.id,
      conceptIds: q.conceptIds,
      correct: verdict.correct,
      context: "lesson",
      sessionId: session.sessionId,
      retry: step.retry,
    });
    let nextRetry = retryIds;
    let nextFirst = firstTry;
    if (!step.retry) {
      nextFirst = { ...firstTry, [q.id]: verdict.correct };
      setFirstTry(nextFirst);
      if (!verdict.correct) {
        nextRetry = [...retryIds, q.id];
        setRetryIds(nextRetry);
      }
    }
    // The answer is recorded, so a refresh resumes at the following step.
    saveDraft({ position: position + 1, retryIds: nextRetry, firstTry: nextFirst });
  }, [actions, canCheck, firstTry, lesson.id, position, response, retryIds, saveDraft, session.sessionId, step, subject.id]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Enter" || confirmExit || finishing || document.querySelector("dialog[open]")) return;
      if (document.activeElement && document.activeElement !== document.body) return;
      e.preventDefault();
      if (!isQuestion || result) advance();
      else check();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [advance, check, confirmExit, finishing, isQuestion, result]);

  if (position >= sequence.length) {
    // Every step was answered before a refresh; only the completion is left to record.
    return (
      <CenteredMessage title="You've finished every step" body={`Record your result for "${lesson.title}" to see how you did.`}>
        <Button onClick={finish} status={finishing ? "working" : undefined} labels={["Saving", "Saved"]}>
          Finish lesson
        </Button>
      </CenteredMessage>
    );
  }

  const lastStep = position >= sequence.length - 1;
  const done = position + (result || !isQuestion ? 1 : 0);
  const headingId = `step-${step.key}`;

  return (
    <div className="flex min-h-dvh flex-col bg-ground">
      <header className="sticky top-(--strip) z-20 border-b border-hair bg-ground">
        <div className="mx-auto flex h-16 max-w-3xl items-center gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setConfirmExit(true)}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-button text-soft hover:bg-key hover:text-ink"
            aria-label="Exit lesson"
          >
            <X aria-hidden="true" className="h-6 w-6" />
          </button>
          <TaxiBar value={done} max={sequence.length} label="Lesson progress" stage={stage} />
          <span className="shrink-0 tabular text-sm font-bold text-soft" aria-hidden="true">
            {Math.min(position + 1, sequence.length)}/{sequence.length}
          </span>
        </div>
      </header>

      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-4 pb-10 pt-6 sm:px-6 sm:pt-10">
          {position === 0 && !result && (
            <div className="mb-8 rounded-card bg-card px-5 py-4 text-ink">
              <p className="font-display text-sm font-medium text-link">
                {subject.shortTitle} · Lesson {lesson.order}
              </p>
              <p className="mt-1 font-display text-lg font-semibold">{lesson.title}</p>
              <RichText text={`**Objective:** ${lesson.objective}`} className="mt-1.5 text-sm leading-relaxed text-soft [&_strong]:text-ink" />
            </div>
          )}
          {step.retry && !result && (
            <p className="mb-4 inline-flex items-center gap-2 rounded-chip bg-warn-bg px-3 py-1.5 font-display text-sm font-semibold text-warn">
              <RotateCcw aria-hidden="true" className="h-4 w-4" /> Let&apos;s try this one again
            </p>
          )}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step.key}
              initial={reduce ? false : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, x: -24 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {step.type === "concept" && <ConceptStep step={step} headingId={headingId} />}
              {step.type === "interactive" && (
                <section aria-labelledby={headingId} className="grid gap-5">
                  <h1 id={headingId} className="text-[1.75rem] font-semibold leading-tight text-ink sm:text-[2.1rem]">
                    {step.title}
                  </h1>
                  <div className="grid gap-3 text-[1.05rem] leading-relaxed text-soft">
                    {step.body.map((p, i) => (
                      <RichText key={i} text={p} />
                    ))}
                  </div>
                  <InteractiveWidget widget={step.widget} />
                </section>
              )}
              {isQuestion && (
                <>
                  <QuestionView
                    question={step.question}
                    response={response}
                    onChange={setResponse}
                    result={result}
                    seedKey={session.sessionId}
                    onSubmit={check}
                  />
                  {inputError && (
                    <p role="alert" className="mt-3 text-sm font-medium text-bad">
                      {inputError}
                    </p>
                  )}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <div className="sticky bottom-0 z-20 pb-safe">
        {isQuestion ? (
          <FeedbackPanel
            question={step.question}
            result={result}
            canCheck={canCheck}
            onCheck={check}
            onContinue={advance}
            continueLabel={lastStep ? "Finish lesson" : "Continue"}
            continueStatus={finishing ? "working" : undefined}
            missNote={step.retry ? null : "You'll see this question again at the end of the lesson."}
          />
        ) : (
          <div className="border-t border-hair bg-rail">
            <div className="mx-auto flex max-w-3xl justify-end px-4 py-4 sm:px-6 sm:py-5">
              <Button size="lg" className="w-full sm:w-auto sm:min-w-48" onClick={advance} status={finishing ? "working" : undefined} labels={["Saving", "Saved"]}>
                {lastStep ? "Finish lesson" : "Continue"}
              </Button>
            </div>
          </div>
        )}
      </div>

      <Dialog
        open={confirmExit}
        onClose={() => setConfirmExit(false)}
        title="Leave this lesson?"
        description="Your place is saved. Come back any time to resume where you left off."
        actions={
          <>
            <Button variant="secondary" onClick={() => setConfirmExit(false)}>
              Keep learning
            </Button>
            <Button variant="dark" onClick={() => router.push("/learn")}>
              Leave lesson
            </Button>
          </>
        }
      />
    </div>
  );
}

function CenteredMessage({ icon, title, body, children }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-ground px-4">
      <div className="w-full max-w-md rounded-card bg-card p-8 text-center shadow-card">
        {icon}
        <h1 className="mt-4 text-2xl font-semibold text-ink">{title}</h1>
        {body && <p className="mt-2 text-soft">{body}</p>}
        <div className="mt-6 flex flex-col gap-3">{children}</div>
      </div>
    </main>
  );
}

function LessonSkeleton() {
  return (
    <div className="min-h-dvh animate-breathe bg-ground" aria-busy="true" aria-label="Loading lesson">
      <div className="mx-auto flex h-16 max-w-3xl items-center gap-4 px-6">
        <div className="h-8 w-8 rounded-chip bg-shape" />
        <div className="h-3 flex-1 rounded-chip bg-well" />
      </div>
      <div className="mx-auto mt-10 max-w-3xl px-6">
        <div className="h-24 rounded-card bg-shape/70" />
        <div className="mt-8 h-9 w-3/4 rounded-lg bg-shape" />
        <div className="mt-6 h-64 rounded-card bg-card ring-1 ring-hair" />
      </div>
    </div>
  );
}
