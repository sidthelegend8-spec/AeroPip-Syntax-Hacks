"use client";

import { useState } from "react";
import { ArrowRight, BookOpen, Crosshair, Info, RotateCcw, Shuffle, Timer } from "lucide-react";
import { subjectIconFor } from "@/components/brand/SubjectIcon";
import { MasteryChip } from "@/components/progress/MasteryChip";
import { useProgress } from "@/components/providers/ProgressProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PRACTICE_DISCLAIMER, PRACTICE_MODE_INFO, sessionHref } from "@/lib/practice-modes";

function formatDuration(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m} min ${s.toString().padStart(2, "0")} s` : `${s} s`;
}

export function PracticeCenter() {
  const { progress, catalog } = useProgress();
  const allLessons = catalog.subjects.flatMap((s) => s.lessons.map((l) => ({ ...l, subjectId: s.id, subjectTitle: s.shortTitle })));
  const [lessonChoice, setLessonChoice] = useState(allLessons[0]?.id);
  const chosen = allLessons.find((l) => l.id === lessonChoice);
  const lessonTitle = (id) => allLessons.find((l) => l.id === id)?.title ?? id;
  const recs = progress.weakConcepts.slice(0, 4).map((id) => ({ id, ...catalog.concepts[id], stats: progress.concepts[id] }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
      <header>
        <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">Practice</p>
        <h1 className="mt-1 text-3xl font-semibold text-navy sm:text-[2.1rem]">Practice and exam center</h1>
        <p className="mt-2 flex max-w-3xl items-start gap-2 text-sm text-ink-soft">
          <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-sky-ink" />
          {PRACTICE_DISCLAIMER}
        </p>
      </header>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid min-w-0 content-start gap-6">
          <section aria-labelledby="timed-title" className="relative overflow-hidden rounded-card bg-navy bg-graticule p-6 text-cloud shadow-lift sm:p-8">
            <Timer aria-hidden="true" className="absolute -right-4 -top-4 h-40 w-40 text-white/5" />
            <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-amber">Exam-style</p>
            <h2 id="timed-title" className="mt-2 text-2xl font-semibold sm:text-3xl">
              Timed practice
            </h2>
            <p className="mt-2 max-w-lg text-cloud/75">{PRACTICE_MODE_INFO.timed.description} Feedback comes on the results screen.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href={sessionHref("timed")} size="lg">
                Start timed set <ArrowRight aria-hidden="true" className="h-5 w-5" />
              </Button>
              {catalog.subjects.map((s) => (
                <Button key={s.id} href={sessionHref("timed", { subject: s.id })} variant="ghost-light" size="lg">
                  {s.shortTitle} only
                </Button>
              ))}
            </div>
          </section>

          <Card as="section" aria-labelledby="modes-title" className="divide-y divide-line">
            <h2 id="modes-title" className="sr-only">
              Practice modes
            </h2>
            <ModeRow icon={Shuffle} title={PRACTICE_MODE_INFO.mixed.title} description={PRACTICE_MODE_INFO.mixed.description} href={sessionHref("mixed")} cta="Start" />
            <ModeRow
              icon={RotateCcw}
              title={`${PRACTICE_MODE_INFO.review.title}${progress.reviewQueue.length ? ` (${progress.reviewQueue.length})` : ""}`}
              description={progress.reviewQueue.length ? PRACTICE_MODE_INFO.review.description : "No missed questions right now. Questions you miss in lessons or practice will appear here."}
              href={progress.reviewQueue.length ? sessionHref("review") : null}
              cta="Review"
            />
            <ModeRow
              icon={Crosshair}
              title={PRACTICE_MODE_INFO.weak.title}
              description={progress.weakConcepts.length ? PRACTICE_MODE_INFO.weak.description : "Answer some questions first. Concepts below the Mastered level, or due for a refresher, show up here."}
              href={progress.weakConcepts.length ? sessionHref("weak") : null}
              cta="Practice"
            />
            {catalog.subjects.map((s) => (
              <ModeRow
                key={s.id}
                icon={subjectIconFor(s.icon)}
                title={s.title}
                description={`${PRACTICE_MODE_INFO.subject.description.replace("one subject's", "this subject's")}`}
                href={sessionHref("subject", { subject: s.id })}
                cta="Start"
              />
            ))}
            <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-end sm:p-6">
              <span className="hidden h-11 w-11 shrink-0 place-items-center rounded-control bg-mist text-navy sm:grid">
                <BookOpen aria-hidden="true" className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <label htmlFor="lesson-pick" className="font-display text-lg font-semibold text-navy">
                  Practice one lesson
                </label>
                <select
                  id="lesson-pick"
                  value={lessonChoice}
                  onChange={(e) => setLessonChoice(e.target.value)}
                  className="mt-2 h-12 w-full rounded-control bg-white px-3 text-navy ring-1 ring-inset ring-line-strong focus:outline-3 focus:outline-sky"
                >
                  {catalog.subjects.map((s) => (
                    <optgroup key={s.id} label={s.title}>
                      {s.lessons.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.order}. {l.title} ({l.practiceCount} questions)
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
              {chosen && (
                <Button href={sessionHref("lesson", { subject: chosen.subjectId, lesson: chosen.id })} variant="dark">
                  Start
                </Button>
              )}
            </div>
          </Card>
        </div>

        <aside className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-6" aria-label="Recommendations and history">
          <Card className="p-5">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">Recommended next</p>
            {recs.length === 0 ? (
              <p className="mt-2 text-sm text-ink-soft">
                {progress.answered === 0
                  ? "Complete a lesson or a practice set and we'll suggest what to review based on your answers."
                  : "Every concept you've answered is at the Mastered level. Try a timed set to check it holds up."}
              </p>
            ) : (
              <ul className="mt-3 grid gap-3">
                {recs.map((r) => (
                  <li key={r.id} className="rounded-control bg-mist p-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium text-navy">{r.label}</p>
                      <MasteryChip level={r.stats.level} refreshDue={r.stats.refreshDue} />
                    </div>
                    <p className="mt-1 text-xs text-ink-soft">
                      Taught in {lessonTitle(r.lessonId)}. Recent score {Math.round(r.stats.score * 100)}%.
                    </p>
                    <div className="mt-2 flex gap-3 text-sm font-semibold">
                      <a className="text-sky-ink hover:underline" href={sessionHref("lesson", { subject: r.subjectId, lesson: r.lessonId })}>
                        Practice it
                      </a>
                      <a className="text-ink-soft hover:underline" href={`/learn/${r.subjectId}/${r.lessonId}`}>
                        Revisit lesson
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card as="section" aria-labelledby="history-title" className="p-5">
            <h2 id="history-title" className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Previous attempts
            </h2>
            {progress.practiceHistory.length === 0 ? (
              <p className="mt-2 text-sm text-ink-soft">Your practice results will be listed here.</p>
            ) : (
              <ol className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-2">
                {progress.practiceHistory.slice(0, 12).map((e) => {
                  const pct = e.total ? Math.round((e.correct / e.total) * 100) : 0;
                  return (
                    <li key={e.id} className="flex items-center justify-between gap-3 rounded-control bg-mist px-3 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-navy">
                          {PRACTICE_MODE_INFO[e.mode].short}
                          {e.scope.lessonId ? `: ${lessonTitle(e.scope.lessonId)}` : e.scope.subjectId ? `: ${catalog.subjects.find((s) => s.id === e.scope.subjectId)?.shortTitle}` : ""}
                        </p>
                        <p className="text-xs text-ink-soft">
                          <time dateTime={e.at}>{new Date(e.at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</time> · {formatDuration(e.durationSec)} · +{e.xp} XP
                        </p>
                      </div>
                      <p className="shrink-0 text-right">
                        <span className="block font-mono font-bold text-navy tabular">
                          {e.correct}/{e.total}
                        </span>
                        <span className="block text-xs text-ink-soft">{pct}%</span>
                      </p>
                    </li>
                  );
                })}
              </ol>
            )}
          </Card>
        </aside>
      </div>
    </div>
  );
}

function ModeRow({ icon: Icon, title, description, href, cta }) {
  return (
    <div className="flex items-center gap-4 p-5 sm:p-6">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-control bg-mist text-navy">
        <Icon aria-hidden="true" className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="font-display text-lg font-semibold text-navy">{title}</h3>
        <p className="text-sm text-ink-soft">{description}</p>
      </div>
      {href ? (
        <Button href={href} variant="secondary" size="sm">
          {cta}
        </Button>
      ) : (
        <Button variant="secondary" size="sm" disabled>
          {cta}
        </Button>
      )}
    </div>
  );
}
