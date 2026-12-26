"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "@/components/icons";
import { PipMood } from "@/components/brand/PipMood";
import { Centered, SessionSkeleton } from "@/components/practice/PracticeSession";
import { AchievementBadge } from "@/components/progress/AchievementBadge";
import { StreakWeek, streakNote } from "@/components/progress/StreakWeek";
import { useProgress } from "@/components/providers/ProgressProvider";
import { FeedbackPanel } from "@/components/questions/FeedbackPanel";
import { QuestionView } from "@/components/questions/QuestionView";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { scoreSet } from "@/lib/practice";
import { preflightQuestions } from "@/lib/preflight";
import { newId } from "@/lib/progress/events";
import { pickCurrentSubject } from "@/lib/progress/path";
import { checkAnswer, isResponseComplete } from "@/lib/scoring";
import { moodWords } from "@/lib/tally/mood-words";

/** The daily question, or three easy ones to wake Pip after a week away. */
export function Preflight({ pool }) {
  const { bfcacheId } = useRouter(); // a fresh visit starts afresh; back and forward restore it
  const { status, retryLoad, progress } = useProgress();
  if (status === "loading") return <SessionSkeleton />;
  if (status === "error") {
    return (
      <Centered title="We couldn't load your progress">
        <Button onClick={retryLoad}>Try again</Button>
      </Centered>
    );
  }
  if (progress.lessonsCompleted === 0) {
    return (
      <Centered title="Finish a lesson first" body="The daily question comes from lessons you've finished, so it's always something you've seen.">
        <Button href="/learn">Go to my first lesson</Button>
      </Centered>
    );
  }
  return <Today key={bfcacheId} pool={pool} />;
}

function Today({ pool }) {
  const { progress, today } = useProgress();
  const [items] = useState(() => (progress.preflightDone ? [] : preflightQuestions({ pool, progress, today })));
  const [mood] = useState(progress.mood); // Pip's mood on arrival; it changes only once the set is done
  const [summary, setSummary] = useState(null);
  return summary || items.length === 0 ? <Cleared summary={summary} /> : <Questions items={items} mood={mood} onDone={setSummary} />;
}

function Questions({ items, mood, onDone }) {
  const { actions } = useProgress();
  const [session] = useState(() => ({ id: newId(), startedAt: Date.now() }));
  const [answers, setAnswers] = useState([]); // one { correct } per checked question
  const [index, setIndex] = useState(0);
  const [response, setResponse] = useState(null);
  const [result, setResult] = useState(null);
  const finishing = useRef(false);

  const { question, lessonId, subjectId } = items[index];
  const last = index + 1 === items.length;
  const canCheck = !result && isResponseComplete(question, response);
  const { title, picture } = moodWords(mood);

  const check = () => {
    if (!canCheck) return;
    const verdict = checkAnswer(question, response);
    actions.recordAnswer({ questionId: question.id, lessonId, subjectId, conceptIds: question.conceptIds, correct: verdict.correct, context: "practice", sessionId: session.id });
    setAnswers([...answers, { correct: verdict.correct }]);
    setResult(verdict);
  };

  const next = async () => {
    if (!last) {
      setIndex(index + 1);
      setResponse(null);
      setResult(null);
      window.scrollTo({ top: 0 });
      return;
    }
    if (finishing.current) return;
    finishing.current = true;
    const score = scoreSet(items, answers);
    const outcome = await actions.completePractice({ sessionId: session.id, mode: "preflight", total: items.length, durationSec: (Date.now() - session.startedAt) / 1000, ...score });
    window.scrollTo({ top: 0 });
    onDone({ correct: score.correct, total: items.length, newAchievements: outcome.newAchievements });
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Enter" || document.querySelector("dialog[open]")) return;
      if (document.activeElement && document.activeElement !== document.body) return;
      e.preventDefault();
      if (result) next();
      else check();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="flex min-h-dvh flex-col bg-ground">
      <Bar count={`${index + 1}/${items.length}`} />
      <main className="flex-1">
        <div className="mx-auto max-w-3xl pb-10 sm:px-6 sm:pt-6">
          <PipMood mood={mood.mood} title={picture} loops={2} className="aspect-video sm:max-w-sm sm:rounded-card" />
          <div className="px-4 pt-5 sm:px-0 sm:pt-7">
            <QuestionView key={question.id} question={question} response={response} onChange={setResponse} result={result} seedKey={session.id} onSubmit={check} eyebrow={mood.mood === "asleep" ? "Pip is waking up" : title} />
          </div>
        </div>
      </main>
      <div className="sticky bottom-0 z-20 pb-safe">
        <FeedbackPanel question={question} result={result} canCheck={canCheck} onCheck={check} onContinue={next} continueLabel={last ? "Finish" : "Next question"} missNote="Added to your review list." />
      </div>
    </div>
  );
}

/** After the last answer, and for the rest of the day. `summary` is null when the learner comes back later. */
function Cleared({ summary }) {
  const { progress, catalog } = useProgress();
  const heading = useRef(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);

  const { mood, streak, week } = progress;
  const subject = catalog.subjects.find((s) => s.id === pickCurrentSubject(catalog.subjects, progress.completedLessonIds, progress.lastActiveSubjectId));
  const lesson = subject.lessons.find((l) => !progress.completedLessonIds.has(l.id));
  const woke = summary && summary.total > 1;

  return (
    <div className="flex min-h-dvh flex-col bg-ground">
      <Bar />
      <main className="flex-1">
        <div className="mx-auto max-w-xl pb-10 sm:px-6 sm:pt-6">
          <PipMood mood={mood.mood} title={moodWords(mood).picture} className="aspect-video sm:rounded-card" />
          <div className="px-4 pt-6 sm:px-0">
            <h1 ref={heading} tabIndex={-1} className="text-3xl font-semibold text-ink outline-none sm:text-4xl">
              {woke ? "Pip is wide awake" : "Cleared for takeoff"}
            </h1>
            <p className="mt-2 leading-relaxed text-soft">
              <Verdict summary={summary} />
            </p>
            <Card as="section" aria-labelledby="streak-title" className="mt-5 p-5">
              <h2 id="streak-title" className="text-lg font-semibold text-ink">
                {streak.current} day streak
              </h2>
              <StreakWeek week={week} className="mt-3" />
              <p className="mt-4 text-sm leading-relaxed text-soft">{streakNote(week)}</p>
            </Card>
            {summary?.newAchievements.map((a) => (
              <Card key={a.id} className="mt-4 flex items-center gap-4 p-5">
                <AchievementBadge achievement={a} />
                <div>
                  <p className="text-sm font-medium text-link">Achievement unlocked</p>
                  <p className="text-lg font-semibold text-ink">{a.title}</p>
                  <p className="text-sm text-soft">{a.description}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </main>
      <div className="sticky bottom-0 z-20 border-t border-hair bg-rail pb-safe">
        <div className="mx-auto grid max-w-xl gap-2.5 px-4 py-4 sm:grid-cols-[auto_1fr] sm:px-6">
          {lesson ? (
            <Button href={`/learn/${subject.id}/${lesson.id}`} size="lg" block className="sm:order-2">
              <span className="whitespace-normal text-balance leading-tight">Next lesson: {lesson.title}</span>
            </Button>
          ) : (
            <Button href="/practice" size="lg" block className="sm:order-2">
              Go to practice
            </Button>
          )}
          <Button href="/learn" size="lg" variant="secondary" block>
            Done for today
          </Button>
        </div>
      </div>
    </div>
  );
}

function Verdict({ summary }) {
  if (!summary) return "Today's question is done. There's a new one tomorrow.";
  const { correct, total } = summary;
  if (total > 1) {
    return correct === total ? "All of them right, after a week or more away. Pip is out of the hangar." : `You got ${correct} of ${total}. What you missed is on your review list, and Pip is out of the hangar.`;
  }
  if (correct === 0) return "Not this time, and that's fine. The question is on your review list, so you'll meet it again.";
  return (
    <>
      <b className="font-semibold text-good">That&apos;s right.</b> Today&apos;s question is done, and there&apos;s a new one tomorrow.
    </>
  );
}

function Bar({ count }) {
  return (
    <header className="sticky top-(--strip) z-20 border-b border-hair bg-ground">
      <div className="mx-auto grid h-14 max-w-3xl grid-cols-[2.75rem_1fr_2.75rem] items-center px-3 sm:px-5">
        <Link href="/learn" className="grid h-11 w-11 place-items-center rounded-button text-soft hover:bg-key hover:text-ink" aria-label="Back to Learn">
          <X className="h-6 w-6" />
        </Link>
        <p className="text-center font-semibold text-ink">Daily Preflight</p>
        {count && <p className="tabular text-right text-sm font-bold text-soft">{count}</p>}
      </div>
    </header>
  );
}
