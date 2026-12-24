"use client";

import Link from "next/link";
import { Check, CircleMinus, Info, RotateCcw, X, Zap } from "lucide-react";
import { AchievementBadge } from "@/components/progress/AchievementBadge";
import { correctAnswerText } from "@/components/questions/answer-text";
import { FeedbackCard } from "@/components/reports/ReportButtons";
import { Button } from "@/components/ui/Button";
import { ProgressBar, ProgressRing } from "@/components/ui/Progress";
import { XP_RULES } from "@/lib/progress/xp";
import { recommendFromResults } from "@/lib/practice";
import { PRACTICE_DISCLAIMER, PRACTICE_MODE_INFO, sessionHref } from "@/lib/practice-modes";

function xpNote(mode, total, xp, correct) {
  if (mode === "review") return `Review earns ${XP_RULES.reviewPerCleared} XP per mistake cleared, up to ${XP_RULES.reviewSessionCap} per set.`;
  if (total < XP_RULES.practiceMinQuestions) return `Sets with fewer than ${XP_RULES.practiceMinQuestions} questions don't earn XP, but every answer still counts toward mastery.`;
  const capped = xp < Math.min(correct, XP_RULES.practiceSessionCap);
  return capped
    ? `You've reached today's practice XP limit of ${XP_RULES.practiceDailyCap}. Answers still count toward mastery.`
    : `Practice earns ${XP_RULES.practicePerCorrect} XP per correct answer, up to ${XP_RULES.practiceSessionCap} per set.`;
}

export function PracticeResults({ mode, items, summary, catalog, onRestart, scope }) {
  const { event, answers, byConcept, byLesson, correct, total, timedOut, newAchievements } = summary;
  const accuracy = total ? Math.round((correct / total) * 100) : 0;
  const lessonInfo = Object.fromEntries(catalog.subjects.flatMap((s) => s.lessons.map((l) => [l.id, { ...l, subjectId: s.id }])));
  const lessonForConcept = Object.fromEntries(Object.entries(catalog.concepts).map(([id, c]) => [id, c.lessonId]));
  const recs = recommendFromResults(byConcept, lessonForConcept);
  const minutes = Math.floor(event.durationSec / 60);
  const seconds = event.durationSec % 60;
  const conceptRows = Object.entries(byConcept)
    .map(([id, r]) => ({ id, label: catalog.concepts[id]?.label ?? id, ...r, pct: r.total ? r.correct / r.total : 0 }))
    .sort((a, b) => a.pct - b.pct);

  return (
    <main className="min-h-dvh bg-cloud pb-16">
      <section className="bg-navy bg-graticule text-cloud">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-sky">{PRACTICE_MODE_INFO[mode].title} results</p>
          <div className="mt-4 flex flex-wrap items-center gap-6">
            <ProgressRing value={correct} max={total} size={128} stroke={10} tone={accuracy >= 80 ? "success" : "sky"} dark label={`Score ${correct} of ${total}`}>
              <span>
                <span className="block font-mono text-3xl font-bold tabular">{accuracy}%</span>
                <span className="block text-xs text-cloud/70">accuracy</span>
              </span>
            </ProgressRing>
            <dl className="grid flex-1 grid-cols-3 gap-3">
              <div>
                <dt className="text-xs text-cloud/70">Score</dt>
                <dd className="font-mono text-2xl font-bold tabular">
                  {correct}/{total}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-cloud/70">Time</dt>
                <dd className="font-mono text-2xl font-bold tabular">
                  {minutes}:{String(seconds).padStart(2, "0")}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-cloud/70">XP earned</dt>
                <dd className="inline-flex items-center gap-1 font-mono text-2xl font-bold text-amber tabular">
                  <Zap aria-hidden="true" className="h-5 w-5" />+{event.xp}
                </dd>
              </div>
            </dl>
          </div>
          <p className="mt-4 text-sm text-cloud/70">{xpNote(mode, total, event.xp, correct)}</p>
          {mode === "review" && correct > 0 && <p className="mt-1 text-sm text-cloud">Cleared {correct} question{correct === 1 ? "" : "s"} from your review list.</p>}
          {timedOut && <p className="mt-2 rounded-control bg-alert/20 px-3 py-2 text-sm text-cloud">Time ran out. Questions you didn&apos;t reach count as incorrect.</p>}
        </div>
      </section>

      <div className="mx-auto grid max-w-4xl gap-6 px-4 pt-8 sm:px-6">
        {newAchievements.length > 0 && (
          <section className="rounded-card border border-amber/50 bg-amber-soft p-5" aria-labelledby="practice-badges">
            <h2 id="practice-badges" className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-amber-ink">
              Achievement unlocked
            </h2>
            <ul className="mt-3 grid gap-3">
              {newAchievements.map((a) => (
                <li key={a.id} className="flex items-center gap-3">
                  <AchievementBadge achievement={a} size="sm" />
                  <span>
                    <span className="block font-display font-semibold text-navy">{a.title}</span>
                    <span className="block text-sm text-ink-soft">{a.description}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-card border border-line bg-white p-5 shadow-card" aria-labelledby="by-lesson">
            <h2 id="by-lesson" className="text-lg font-semibold text-navy">
              By topic
            </h2>
            <ul className="mt-4 grid gap-4">
              {Object.entries(byLesson).map(([id, r]) => (
                <li key={id}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-medium text-navy">{lessonInfo[id]?.title ?? id}</span>
                    <span className="font-mono font-bold text-navy tabular">
                      {r.correct}/{r.total}
                    </span>
                  </div>
                  <ProgressBar value={r.correct} max={r.total} label={`${lessonInfo[id]?.title}: ${r.correct} of ${r.total} correct`} tone={r.correct === r.total ? "success" : "sky"} size="sm" className="mt-1.5" />
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-card border border-line bg-white p-5 shadow-card" aria-labelledby="recs">
            <h2 id="recs" className="text-lg font-semibold text-navy">
              What to review next
            </h2>
            {recs.length === 0 ? (
              <p className="mt-2 text-sm text-ink-soft">No concept in this set fell below 70%. Keep the streak going with a lesson or a timed set.</p>
            ) : (
              <ul className="mt-3 grid gap-2">
                {recs.map((r) => {
                  const l = lessonInfo[r.lessonId];
                  return (
                    <li key={r.conceptId} className="rounded-control bg-mist p-3">
                      <p className="font-medium text-navy">{catalog.concepts[r.conceptId]?.label}</p>
                      <p className="text-xs text-ink-soft">
                        {Math.round(r.accuracy * 100)}% in this set · taught in {l?.title}
                      </p>
                      <div className="mt-1.5 flex gap-3 text-sm font-semibold">
                        <Link href={`/learn/${l.subjectId}/${l.id}`} className="text-sky-ink hover:underline">
                          Revisit lesson
                        </Link>
                        <Link href={sessionHref("lesson", { subject: l.subjectId, lesson: l.id })} className="text-ink-soft hover:underline">
                          Practice it
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            {conceptRows.length > 0 && (
              <details className="mt-4">
                <summary className="cursor-pointer text-sm font-semibold text-navy">All concepts in this set</summary>
                <ul className="mt-2 grid gap-1.5 text-sm">
                  {conceptRows.map((c) => (
                    <li key={c.id} className="flex justify-between gap-3">
                      <span className="text-ink-soft">{c.label}</span>
                      <span className="font-mono font-bold text-navy tabular">
                        {c.correct}/{c.total}
                      </span>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </section>
        </div>

        <section className="rounded-card border border-line bg-white p-5 shadow-card" aria-labelledby="answers">
          <h2 id="answers" className="text-lg font-semibold text-navy">
            Question by question
          </h2>
          <ol className="mt-4 grid gap-3">
            {items.map((it, i) => {
              const a = answers[i];
              const state = !a ? "skipped" : a.correct ? "correct" : "wrong";
              const Icon = state === "correct" ? Check : state === "wrong" ? X : CircleMinus;
              return (
                <li key={it.question.id} className="rounded-control ring-1 ring-inset ring-line">
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-start gap-3 p-4">
                      <span
                        className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full ${
                          state === "correct" ? "bg-success text-white" : state === "wrong" ? "bg-alert text-white" : "bg-mist text-ink-muted"
                        }`}
                      >
                        <Icon aria-hidden="true" className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="sr-only">{state === "correct" ? "Correct. " : state === "wrong" ? "Incorrect. " : "Not answered. "}</span>
                        <span className="block font-medium leading-snug text-navy">{it.question.prompt}</span>
                        <span className="mt-0.5 block text-xs text-ink-muted">{lessonInfo[it.lessonId]?.title}</span>
                      </span>
                      <span className="text-xs font-semibold text-sky-ink group-open:hidden">Show</span>
                    </summary>
                    <div className="border-t border-line px-4 py-3 text-sm">
                      <p className="text-navy">
                        <span className="font-semibold">Correct answer: </span>
                        {correctAnswerText(it.question)}
                      </p>
                      <p className="mt-1 leading-relaxed text-ink-soft">{it.question.explanation}</p>
                    </div>
                  </details>
                </li>
              );
            })}
          </ol>
        </section>

        <p className="flex items-start gap-2 text-sm text-ink-soft">
          <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-sky-ink" />
          Practice performance only. {PRACTICE_DISCLAIMER}
        </p>

        <FeedbackCard title="Did a question seem off?" text="Tell us and we'll check it." />

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button size="lg" onClick={onRestart}>
            <RotateCcw aria-hidden="true" className="h-5 w-5" /> Practice again
          </Button>
          <Button size="lg" variant="secondary" href="/practice">
            Practice center
          </Button>
          <Button size="lg" variant="ghost" href="/learn">
            Dashboard
          </Button>
        </div>
        {scope && null}
      </div>
    </main>
  );
}
