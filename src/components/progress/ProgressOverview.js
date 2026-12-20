"use client";

import Link from "next/link";
import { Flame, Info, Target, Zap } from "lucide-react";
import { Tally } from "@/components/brand/Tally";
import { AchievementBadge } from "@/components/progress/AchievementBadge";
import { MasteryChip } from "@/components/progress/MasteryChip";
import { useProgress } from "@/components/providers/ProgressProvider";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/Progress";
import { FUNDAMENTALS_MASTERY_THRESHOLD } from "@/lib/progress/achievements";
import { weekdayLabel } from "@/lib/progress/dates";
import { MASTERY } from "@/lib/progress/mastery";
import { sessionHref } from "@/lib/practice-modes";
import { TALLY_STAGES } from "@/lib/tally/stage";

export function ProgressOverview() {
  const { progress, catalog } = useProgress();
  const accuracy = progress.answered ? Math.round((progress.answeredCorrect / progress.answered) * 100) : null;
  const weekXp = progress.xpHistory.reduce((n, d) => n + d.xp, 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
      <header>
        <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">Progress</p>
        <h1 className="mt-1 text-3xl font-semibold text-navy sm:text-[2.1rem]">Your flight log</h1>
        <p className="mt-1 text-ink-soft">Everything here is calculated from the lessons and practice you&apos;ve actually completed.</p>
      </header>

      <dl className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile icon={Zap} label="Total XP" value={progress.totalXp} hint={`${weekXp} XP in the last 7 days`} />
        <Tile icon={Flame} label="Current streak" value={`${progress.streak.current} day${progress.streak.current === 1 ? "" : "s"}`} hint={`Longest: ${progress.streak.longest}`} />
        <Tile icon={Target} label="First-try accuracy" value={accuracy == null ? "None yet" : `${accuracy}%`} hint={`${progress.answered} questions answered`} />
        <Tile icon={Zap} label="Mistakes cleared" value={progress.reviewCleared} hint={`${progress.reviewQueue.length} still on your review list`} />
      </dl>

      <TallyHangar tally={progress.tally} />

      <section aria-labelledby="ach-title" className="mt-10">
        <h2 id="ach-title" className="text-xl font-semibold text-navy">
          Achievements
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {progress.achievements.map((a) => (
            <li key={a.id} className={`flex items-center gap-4 rounded-card border p-4 ${a.unlockedAt ? "border-amber/50 bg-white shadow-card" : "border-line bg-white/60"}`}>
              <AchievementBadge achievement={a} />
              <div className="min-w-0">
                <p className={`font-display text-lg font-semibold ${a.unlockedAt ? "text-navy" : "text-ink-soft"}`}>{a.title}</p>
                <p className="text-sm text-ink-soft">{a.description}</p>
                <p className="mt-0.5 text-xs font-semibold text-ink-muted">
                  {a.unlockedAt ? `Earned ${new Date(a.unlockedAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}` : "Not earned yet"}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="mastery-title" className="mt-10">
        <h2 id="mastery-title" className="text-xl font-semibold text-navy">
          Mastery by concept
        </h2>
        <Card className="mt-4 flex items-start gap-3 bg-sky-soft/40 p-4">
          <Info aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-sky-ink" />
          <p className="text-sm leading-relaxed text-navy">
            Mastery looks at your {MASTERY.window} most recent first-try answers on each concept, from lessons and practice. <strong>Learning</strong> is below{" "}
            {MASTERY.practicingAt * 100}%, <strong>Practicing</strong> is {MASTERY.practicingAt * 100}% or more, and <strong>Mastered</strong> needs at least{" "}
            {MASTERY.minAttempts} answers, {MASTERY.masteredAt * 100}% or more correct, and your latest answer right. A mastered concept you haven&apos;t practiced for{" "}
            {MASTERY.refreshAfterDays} days is marked <strong>Refresher due</strong>. Retrying a question inside the same lesson does not count. Fundamentals Mastered also needs every
            Flight Fundamentals lesson completed and at least {FUNDAMENTALS_MASTERY_THRESHOLD}% of its concepts mastered.
          </p>
        </Card>
        <div className="mt-4 grid gap-6 lg:grid-cols-2">
          {catalog.subjects.map((subject) => {
            const stats = progress.subjects[subject.id];
            return (
              <Card as="section" key={subject.id} aria-labelledby={`m-${subject.id}`} className="p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 id={`m-${subject.id}`} className="text-lg font-semibold text-navy">
                    {subject.title}
                  </h3>
                  <span className="font-mono text-sm font-bold text-navy">{stats.mastery.percent}%</span>
                </div>
                <ProgressBar value={stats.mastery.mastered} max={stats.mastery.total} tone="success" size="sm" className="mt-2" label={`${subject.title} mastery`} />
                <p className="mt-1 text-xs text-ink-soft">
                  {stats.mastery.mastered} of {stats.mastery.total} concepts mastered · {stats.completed} of {stats.total} lessons complete
                </p>
                <div className="mt-4 grid gap-4">
                  {subject.lessons
                    .filter((l) => l.concepts.length > 0)
                    .map((lesson) => (
                      <div key={lesson.id}>
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-display text-sm font-semibold text-ink-soft">
                            {lesson.order}. {lesson.title}
                          </p>
                          <Link href={sessionHref("lesson", { subject: subject.id, lesson: lesson.id })} className="text-xs font-semibold text-sky-ink hover:underline">
                            Practice
                          </Link>
                        </div>
                        <ul className="mt-1.5 grid gap-1.5">
                          {lesson.concepts.map((c) => {
                            const s = progress.concepts[c.id];
                            return (
                              <li key={c.id} className="flex items-center justify-between gap-3 rounded-lg bg-mist px-3 py-2">
                                <span className="text-sm text-navy">{c.label}</span>
                                <span className="flex items-center gap-2">
                                  {s.attempts > 0 && <span className="font-mono text-xs text-ink-muted">{Math.round(s.score * 100)}%</span>}
                                  <MasteryChip level={s.level} refreshDue={s.refreshDue} />
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="xp-title" className="mt-10">
        <h2 id="xp-title" className="text-xl font-semibold text-navy">
          XP this week
        </h2>
        <Card className="mt-4 p-5">
          <ul className="grid grid-cols-7 gap-2 text-center">
            {progress.xpHistory.map((d) => (
              <li key={d.day} className="rounded-lg bg-mist px-1 py-3">
                <p className="text-xs font-semibold text-ink-muted">{weekdayLabel(d.day)}</p>
                <p className={`mt-1 font-mono text-lg font-bold tabular ${d.xp >= progress.dailyGoal ? "text-success" : "text-navy"}`}>{d.xp}</p>
                <p className="sr-only">{d.xp >= progress.dailyGoal ? "goal met" : "goal not met"}</p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-ink-soft">Green days met your daily goal of {progress.dailyGoal} XP.</p>
        </Card>
      </section>
    </div>
  );
}

function Tile({ icon: Icon, label, value, hint }) {
  return (
    <div className="rounded-card border border-line bg-white p-4 shadow-card">
      <dt className="flex items-center gap-1.5 text-xs font-medium text-ink-soft">
        <Icon aria-hidden="true" className="h-4 w-4 text-sky-ink" />
        {label}
      </dt>
      <dd className="mt-1.5 font-mono text-2xl font-bold text-navy tabular">{value}</dd>
      <dd className="text-xs text-ink-muted">{hint}</dd>
    </div>
  );
}

const shortDate = (iso) => new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

/** All eight of Tally's stages: earned ones in color, locked ones as silhouettes. */
function TallyHangar({ tally }) {
  return (
    <section aria-labelledby="hangar-title" className="mt-10">
      <h2 id="hangar-title" className="text-xl font-semibold text-navy">
        Tally&apos;s hangar
      </h2>
      <p className="mt-1 text-sm text-ink-soft">Tally grows as you learn. Stages unlock in order, and once earned they stay earned.</p>
      <ol className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TALLY_STAGES.map((s, i) => {
          const earned = i <= tally.stage;
          const current = i === tally.stage;
          const at = tally.reached.find((r) => r.stage === i)?.at;
          return (
            <li
              key={s.id}
              aria-current={current ? "step" : undefined}
              className={`flex flex-col rounded-card border p-4 ${current ? "border-sky bg-white shadow-card ring-2 ring-inset ring-sky/40" : earned ? "border-line bg-white" : "border-line bg-white/60"}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-ink-muted">Stage {i + 1}</span>
                {current && <span className="rounded-full bg-sky-soft px-2 py-0.5 text-xs font-semibold text-sky-ink">Now</span>}
              </div>
              <Tally stage={i} silhouette={!earned} title={earned ? `Tally as ${s.name}` : `${s.name}, locked`} className={`my-2 h-auto w-full ${earned ? "" : "text-line"}`} />
              <p className={`font-display text-lg font-semibold ${earned ? "text-navy" : "text-ink-soft"}`}>{s.name}</p>
              <p className="text-sm text-ink-soft">{tally.goals?.[i] ?? s.goal}</p>
              <p className="mt-auto pt-1 text-xs font-semibold text-ink-muted">{earned ? (at ? `Reached ${shortDate(at)}` : "Where you started") : "Locked"}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
