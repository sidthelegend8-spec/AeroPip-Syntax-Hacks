"use client";

import { useEffect, useState } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Flame, Target, Timer, Zap } from "lucide-react";
import { Tally, withArticle } from "@/components/brand/Tally";
import { AchievementBadge } from "@/components/progress/AchievementBadge";
import { MasteryChip } from "@/components/progress/MasteryChip";
import { useProgress } from "@/components/providers/ProgressProvider";
import { FeedbackCard } from "@/components/reports/ReportButtons";
import { Button } from "@/components/ui/Button";
import { ProgressRing } from "@/components/ui/Progress";
import { TALLY_STAGES, evolutionInSession } from "@/lib/tally/stage";

function useCountUp(target, enabled) {
  const [value, setValue] = useState(enabled ? 0 : target);
  useEffect(() => {
    if (!enabled) return undefined;
    const controls = animate(0, target, { duration: 1.1, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setValue(Math.round(v)) });
    return () => controls.stop();
  }, [target, enabled]);
  return value;
}

export function LessonComplete({ lesson, subject, nextLesson, summary }) {
  const reduce = useReducedMotion();
  const { catalog } = useProgress();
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
    <main className="min-h-dvh bg-navy bg-graticule pb-16 text-cloud">
      <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-16">
        <CompletionFlight reduce={reduce} />
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduce ? 0 : 0.5, duration: 0.4 }}
          className="text-center"
        >
          <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-sky">Lesson complete</p>
          <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">{lesson.title}</h1>
          <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/8 px-5 py-2.5 font-mono text-3xl font-bold text-amber ring-1 ring-inset ring-amber/30" aria-live="polite">
            <Zap aria-hidden="true" className="h-7 w-7" />+{xp} XP
          </p>
          {xpNote && <p className="mx-auto mt-3 max-w-md text-sm text-cloud/70">{xpNote}</p>}
        </motion.div>

        {evolution && <TallyEvolved evolution={evolution} next={progressAfter.tally.next} reduce={reduce} />}

        <dl className="mt-10 grid grid-cols-3 gap-3">
          <Stat icon={Target} label="First-try correct" value={`${correctFirstTry}/${total}`} />
          <Stat icon={Zap} label="Accuracy" value={`${accuracy}%`} />
          <Stat icon={Timer} label="Time" value={`${minutes} min`} />
        </dl>

        <section className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-4 rounded-card bg-white/6 p-5 ring-1 ring-inset ring-white/10">
            <ProgressRing value={progressAfter.todayXp} max={progressAfter.dailyGoal} size={76} stroke={7} tone={goalMetNow ? "success" : "sky"} dark label="Daily goal progress">
              <span className="font-mono text-sm font-bold">{progressAfter.goalPercent}%</span>
            </ProgressRing>
            <div>
              <p className="font-display text-lg font-semibold">{goalMetNow ? "Daily goal reached" : "Daily goal"}</p>
              <p className="text-sm text-cloud/70">
                {goalMetNow
                  ? "Great work today. Anything more is a bonus."
                  : `${progressAfter.dailyGoal - progressAfter.todayXp} XP to go today.`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 rounded-card bg-white/6 p-5 ring-1 ring-inset ring-white/10">
            <span className="grid h-[76px] w-[76px] shrink-0 place-items-center rounded-full bg-amber/15 ring-1 ring-inset ring-amber/30">
              <Flame aria-hidden="true" className="h-8 w-8 text-amber" />
            </span>
            <div>
              <p className="font-display text-lg font-semibold">
                {progressAfter.streak.current} day{progressAfter.streak.current === 1 ? "" : "s"} in a row
              </p>
              <p className="text-sm text-cloud/70">
                Longest streak: {progressAfter.streak.longest} day{progressAfter.streak.longest === 1 ? "" : "s"}.
              </p>
            </div>
          </div>
        </section>

        {newAchievements.length > 0 && (
          <section className="mt-4 rounded-card bg-amber/10 p-5 ring-1 ring-inset ring-amber/30" aria-labelledby="new-badges">
            <h2 id="new-badges" className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-amber">
              Achievement unlocked
            </h2>
            <ul className="mt-3 grid gap-3">
              {newAchievements.map((a) => (
                <li key={a.id} className="flex items-center gap-4">
                  <AchievementBadge achievement={a} />
                  <div>
                    <p className="font-display text-lg font-semibold">{a.title}</p>
                    <p className="text-sm text-cloud/70">{a.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-4 rounded-card bg-white p-5 text-ink sm:p-6" aria-labelledby="concepts-heading">
          <h2 id="concepts-heading" className="text-lg font-semibold text-navy">
            Concepts in this lesson
          </h2>
          <p className="mt-1 text-sm text-ink-soft">
            {lesson.isReview
              ? "Review answers count toward the mastery of every concept they cover."
              : `${mastered.length} of ${lesson.concepts.length} mastered. A concept is mastered after at least 3 answers with 80% or more correct and your latest answer right.`}
          </p>
          {lesson.concepts.length > 0 && (
            <ul className="mt-4 grid gap-2">
              {lesson.concepts.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 rounded-control bg-mist px-4 py-2.5">
                  <span className="text-navy">{c.label}</span>
                  <MasteryChip level={progressAfter.concepts[c.id]?.level ?? "new"} />
                </li>
              ))}
            </ul>
          )}
          {missedConcepts.length > 0 && (
            <div className="mt-5">
              <h3 className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-alert">Worth another look</h3>
              <ul className="mt-2 flex flex-wrap gap-2">
                {missedConcepts.map((id) => (
                  <li key={id} className="rounded-full bg-alert-soft px-3 py-1.5 text-sm text-navy ring-1 ring-inset ring-alert/30">
                    {label(id)}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-sm text-ink-soft">The questions you missed are saved in your review list.</p>
            </div>
          )}
        </section>

        <FeedbackCard dark className="mt-4" title="Spot a problem, or have an idea?" text="Tell us and we'll make this lesson better." />

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          {nextLesson ? (
            <Button size="lg" href={`/learn/${subject.id}/${nextLesson.id}`}>
              Next: {nextLesson.title} <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </Button>
          ) : (
            <Button size="lg" href="/practice">
              Go to practice <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </Button>
          )}
          <Button size="lg" variant="ghost-light" href="/learn">
            Back to dashboard
          </Button>
        </div>
      </div>
    </main>
  );
}

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="rounded-card bg-white/6 p-4 text-center ring-1 ring-inset ring-white/10">
      <dt className="flex items-center justify-center gap-1.5 text-xs text-cloud/70">
        <Icon aria-hidden="true" className="h-3.5 w-3.5" />
        {label}
      </dt>
      <dd className="mt-1 font-mono text-2xl font-bold tabular">{value}</dd>
    </div>
  );
}

/** A contrail drawn across a waypoint arc, ending at a lit waypoint. */
function CompletionFlight({ reduce }) {
  const path = "M20 120 C 120 120, 160 40, 260 40 S 400 90, 460 60";
  return (
    <svg viewBox="0 0 480 150" className="mx-auto h-auto w-full max-w-lg" aria-hidden="true">
      <path d={path} fill="none" stroke="rgb(244 247 250 / 0.12)" strokeWidth="2" strokeDasharray="4 8" />
      <motion.path
        d={path}
        fill="none"
        stroke="var(--color-sky)"
        strokeWidth="3"
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      />
      {[20, 260].map((x, i) => (
        <circle key={x} cx={x} cy={i === 0 ? 120 : 40} r="6" fill="var(--color-navy)" stroke="var(--color-cloud)" strokeOpacity="0.5" strokeWidth="2" />
      ))}
      <motion.g initial={reduce ? false : { scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: reduce ? 0 : 1.1, type: "spring", stiffness: 260, damping: 18 }} style={{ originX: "460px", originY: "60px" }}>
        <circle cx="460" cy="60" r="16" fill="var(--color-amber)" opacity="0.2" />
        <circle cx="460" cy="60" r="9" fill="var(--color-amber)" />
        <path d="M455 60 l3.5 3.5 l6.5 -7" fill="none" stroke="var(--color-navy)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </motion.g>
    </svg>
  );
}

/** Pip's evolution: the old stage lifts away, an amber burst, and the new stage settles in. */
function TallyEvolved({ evolution, next, reduce }) {
  const { from, to } = evolution;
  const name = TALLY_STAGES[to].name;
  const spring = { type: "spring", stiffness: 260, damping: 16 };
  return (
    <section className="mt-8 rounded-card bg-amber/10 p-5 text-center ring-1 ring-inset ring-amber/30" aria-labelledby="tally-evolved">
      <h2 id="tally-evolved" className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-amber">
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
              className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-amber"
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
        <p className="mt-1 text-sm text-cloud/70">
          Next, {withArticle(next.name)}. {next.goal}
        </p>
      )}
    </section>
  );
}
