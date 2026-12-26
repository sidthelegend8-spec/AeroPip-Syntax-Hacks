"use client";

import { useEffect, useState } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Stripes } from "@/components/icons";
import { Tally, withArticle } from "@/components/brand/Tally";
import { AchievementBadge } from "@/components/progress/AchievementBadge";
import { useCalls } from "@/components/calls/useCalls";
import { MasteryChip } from "@/components/progress/MasteryChip";
import { useProgress } from "@/components/providers/ProgressProvider";
import { FeedbackCard } from "@/components/reports/ReportButtons";
import { Button } from "@/components/ui/Button";
import { ProgressRing } from "@/components/ui/Progress";
import { StatStrip } from "@/components/ui/StatStrip";
import { TALLY_STAGES, evolutionInSession } from "@/lib/tally/stage";
import { Takeoff } from "./Takeoff";

function useCountUp(target, enabled) {
  const [value, setValue] = useState(enabled ? 0 : target);
  useEffect(() => {
    if (!enabled) return undefined;
    const controls = animate(0, target, { duration: 0.6, delay: 0.85, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setValue(Math.round(v)) });
    return () => controls.stop();
  }, [target, enabled]);
  return value;
}

export function LessonComplete({ lesson, subject, nextLesson, summary }) {
  const reduce = useReducedMotion();
  const { catalog } = useProgress();
  const askFirst = useCalls()?.shouldAsk;
  const onTo = (href) => (askFirst ? `/calls?next=${encodeURIComponent(href)}` : href); // once: "Should Pip call you?"
  const { event, progressAfter, newAchievements, correctFirstTry, total, missedConcepts, durationSec } = summary;
  const xp = useCountUp(event.xp, !reduce);
  const accuracy = total ? Math.round((correctFirstTry / total) * 100) : 100;
  const minutes = Math.max(1, Math.round(durationSec / 60));
  const goalMetNow = progressAfter.goalMet;
  const mastered = lesson.concepts.filter((c) => progressAfter.concepts[c.id]?.level === "mastered");
  const label = (id) => catalog.concepts[id]?.label ?? id;
  const evolution = progressAfter.tally ? evolutionInSession(progressAfter.tally, event.sessionId) : null;

  let xpNote = null;
  if (!event.firstCompletion && event.xp > 0) xpNote = "Replay bonus. Replays earn XP once per lesson each day.";
  if (!event.firstCompletion && event.xp === 0) xpNote = "You already earned today's replay XP for this lesson. Practice still counts toward mastery.";

  return (
    <main className="min-h-dvh bg-ground pb-16 text-ink">
      <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-16">
        <Takeoff stage={evolution ? evolution.from : progressAfter.tally?.stage} className="mx-auto max-w-md" />
        <div className="mt-4 text-center">
          <p className="font-display text-sm font-medium text-link">Lesson complete</p>
          <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">{lesson.title}</h1>
          <p className="mt-3 inline-flex items-center gap-2 rounded-button bg-key px-5 py-2 tabular text-3xl font-semibold text-sign shadow-card" aria-live="polite">
            +{xp} XP
          </p>
          {xpNote && <p className="mx-auto mt-3 max-w-md text-sm text-muted">{xpNote}</p>}
        </div>

        {evolution && <TallyEvolved evolution={evolution} next={progressAfter.tally.next} reduce={reduce} />}

        <StatStrip
          className="mt-10"
          stats={[
            { label: "Right first try", value: `${correctFirstTry}/${total}` },
            { label: "Accuracy", value: `${accuracy}%` },
            { label: "Time", value: `${minutes} min` },
          ]}
        />

        <section className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-4 rounded-card bg-card p-5 shadow-card">
            <ProgressRing value={progressAfter.todayXp} max={progressAfter.dailyGoal} size={76} stroke={7} tone={goalMetNow ? "success" : "sky"} label="Daily goal progress">
              <span className="tabular text-sm font-bold">{progressAfter.goalPercent}%</span>
            </ProgressRing>
            <div>
              <p className="font-display text-lg font-semibold">{goalMetNow ? "Daily goal reached" : "Daily goal"}</p>
              <p className="text-sm text-muted">
                {goalMetNow
                  ? "Great work today. Anything more is a bonus."
                  : `${progressAfter.dailyGoal - progressAfter.todayXp} XP to go today.`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 rounded-card bg-card p-5 shadow-card">
            <span className="grid h-[76px] w-[76px] shrink-0 place-items-center rounded-control bg-well shadow-sunk">
              <Stripes className="h-8 w-8 text-sign" />
            </span>
            <div>
              <p className="font-display text-lg font-semibold">
                {progressAfter.streak.current} day streak
              </p>
              <p className="text-sm text-muted">
                Longest streak: {progressAfter.streak.longest} day{progressAfter.streak.longest === 1 ? "" : "s"}.
              </p>
            </div>
          </div>
        </section>

        {newAchievements.length > 0 && (
          <section className="mt-4 rounded-card bg-warn/10 p-5 ring-1 ring-inset ring-warn/30" aria-labelledby="new-badges">
            <h2 id="new-badges" className="font-display text-sm font-medium text-warn">
              Achievement unlocked
            </h2>
            <ul className="mt-3 grid gap-3">
              {newAchievements.map((a) => (
                <li key={a.id} className="flex items-center gap-4">
                  <AchievementBadge achievement={a} />
                  <div>
                    <p className="font-display text-lg font-semibold">{a.title}</p>
                    <p className="text-sm text-muted">{a.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-4 rounded-card bg-card p-5 text-ink shadow-card sm:p-6" aria-labelledby="concepts-heading">
          <h2 id="concepts-heading" className="text-lg font-semibold text-ink">
            Concepts in this lesson
          </h2>
          <p className="mt-1 text-sm text-soft">
            {lesson.isReview
              ? "Review answers count toward the mastery of every concept they cover."
              : `${mastered.length} of ${lesson.concepts.length} mastered. A concept is mastered after at least 3 answers with 80% or more correct and your latest answer right.`}
          </p>
          {lesson.concepts.length > 0 && (
            <ul className="mt-4 grid gap-2">
              {lesson.concepts.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 rounded-control bg-key px-4 py-2.5">
                  <span className="text-ink">{c.label}</span>
                  <MasteryChip level={progressAfter.concepts[c.id]?.level ?? "new"} />
                </li>
              ))}
            </ul>
          )}
          {missedConcepts.length > 0 && (
            <div className="mt-5">
              <h3 className="font-display text-sm font-medium text-bad">Worth another look</h3>
              <ul className="mt-2 flex flex-wrap gap-2">
                {missedConcepts.map((id) => (
                  <li key={id} className="rounded-chip bg-bad-bg px-3 py-1.5 text-sm text-ink ring-1 ring-inset ring-bad/30">
                    {label(id)}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-sm text-soft">The questions you missed are saved in your review list.</p>
            </div>
          )}
        </section>

        <FeedbackCard className="mt-4" title="Spot a problem, or have an idea?" text="Tell us and we'll make this lesson better." />

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          {nextLesson ? (
            <Button size="lg" href={onTo(`/learn/${subject.id}/${nextLesson.id}`)}>
              Next: {nextLesson.title} <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </Button>
          ) : (
            <Button size="lg" href={onTo("/practice")}>
              Go to practice <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </Button>
          )}
          <Button size="lg" variant="secondary" href={onTo("/learn")}>
            Back to dashboard
          </Button>
        </div>
      </div>
    </main>
  );
}

/** Pip's evolution: the old stage lifts away, a yellow ring, and the new stage settles in. */
function TallyEvolved({ evolution, next, reduce }) {
  const { from, to } = evolution;
  const name = TALLY_STAGES[to].name;
  const spring = { type: "spring", stiffness: 260, damping: 16 };
  return (
    <section className="mt-8 rounded-card bg-card p-5 text-center shadow-card" aria-labelledby="tally-evolved">
      <h2 id="tally-evolved" className="font-display text-sm font-medium text-link">
        Pip evolved
      </h2>
      <div className="relative mx-auto mt-2 aspect-[2/1] w-full max-w-xs">
        {!reduce && (
          <>
            <motion.div className="absolute inset-0" initial={{ opacity: 1, scale: 1 }} animate={{ opacity: 0, scale: 0.7, y: -10 }} transition={{ delay: 0.9, duration: 0.35, ease: [0.55, 0, 1, 0.45] }}>
              <Tally stage={from} className="h-full w-full" />
            </motion.div>
            <motion.span
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-sign"
              initial={{ opacity: 0, scale: 0.2 }}
              animate={{ opacity: [0, 1, 0], scale: [0.2, 1.6, 2.2] }}
              transition={{ delay: 1.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            />
          </>
        )}
        <motion.div className="absolute inset-0" initial={reduce ? false : { opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={reduce ? { duration: 0 } : { ...spring, delay: 1.2 }}>
          <Tally stage={to} title={`Pip, now ${withArticle(name)}`} className="h-full w-full" />
        </motion.div>
      </div>
      <p className="font-display text-xl font-semibold" aria-live="polite">
        Pip is now {withArticle(name)}.
      </p>
      {next && (
        <p className="mt-1 text-sm text-muted">
          Next, {withArticle(next.name)}. {next.goal}
        </p>
      )}
    </section>
  );
}
