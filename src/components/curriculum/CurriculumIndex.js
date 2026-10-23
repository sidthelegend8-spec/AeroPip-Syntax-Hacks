"use client";

import Link from "next/link";
import { Check, Clock, Compass, Flag, Lock, Plane, Play, RotateCcw } from "lucide-react";
import { useProgress } from "@/components/providers/ProgressProvider";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/Progress";
import { lessonStates, pickCurrentSubject } from "@/lib/progress/path";
import { sessionHref } from "@/lib/practice-modes";

/** Every lesson in both courses, with its status, so learners can jump straight to one. */
export function CurriculumIndex() {
  const { progress, catalog, drafts } = useProgress();
  const currentSubjectId = pickCurrentSubject(catalog.subjects, progress.completedLessonIds, progress.lastActiveSubjectId);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-10">
      <header>
        <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">Curriculum</p>
        <h1 className="mt-1 text-3xl font-semibold text-navy sm:text-[2.1rem]">All lessons</h1>
        <p className="mt-1 max-w-2xl text-ink-soft">
          Jump to any lesson you&apos;ve unlocked, or review one you&apos;ve finished. Lessons open in order, so each course builds on the lesson before.
        </p>
        <nav aria-label="Courses" className="mt-5 flex flex-wrap gap-2">
          {catalog.subjects.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 font-display text-sm font-semibold text-navy ring-1 ring-inset ring-line-strong hover:bg-mist"
            >
              {s.icon === "compass" ? <Compass aria-hidden="true" className="h-4 w-4 text-sky-ink" /> : <Plane aria-hidden="true" className="h-4 w-4 text-sky-ink" />}
              {s.title}
            </a>
          ))}
        </nav>
      </header>

      <div className="mt-8 grid gap-10">
        {catalog.subjects.map((subject) => {
          const stats = progress.subjects[subject.id];
          const states = lessonStates(subject.lessonIds, progress.completedLessonIds, { isCurrentSubject: subject.id === currentSubjectId });
          return (
            <section key={subject.id} id={subject.id} aria-labelledby={`cur-${subject.id}`} className="scroll-mt-24">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 id={`cur-${subject.id}`} className="text-2xl font-semibold text-navy">
                    {subject.title}
                  </h2>
                  <p className="text-sm text-ink-soft">
                    {stats.completed} of {stats.total} lessons complete · {stats.mastery.mastered} of {stats.mastery.total} concepts mastered
                  </p>
                </div>
                <div className="w-full sm:w-56">
                  <ProgressBar value={stats.completed} max={stats.total} tone="success" label={`${subject.title} lessons completed`} />
                </div>
              </div>

              <ol className="mt-5 grid gap-3">
                {subject.lessons.map((lesson, i) => {
                  const { state } = states[i];
                  const href = `/learn/${subject.id}/${lesson.id}`;
                  const best = progress.lessons[lesson.id]?.bestAccuracy;
                  const hasDraft = Boolean(drafts[lesson.id]);
                  const previous = subject.lessons[i - 1];
                  return (
                    <li
                      key={lesson.id}
                      className={`flex flex-col gap-4 rounded-card border p-4 sm:flex-row sm:items-center sm:p-5 ${
                        state === "locked" ? "border-line bg-white/60" : "border-line bg-white shadow-card"
                      } ${state === "current" ? "ring-2 ring-sky" : ""}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${
                          {
                            completed: "bg-success text-white",
                            current: "bg-sky text-navy",
                            available: "bg-white text-sky-ink ring-2 ring-inset ring-sky",
                            locked: "bg-mist text-ink-muted",
                          }[state]
                        }`}
                      >
                        {state === "completed" ? (
                          <Check className="h-5 w-5" strokeWidth={3} />
                        ) : state === "locked" ? (
                          <Lock className="h-4 w-4" />
                        ) : lesson.isReview ? (
                          <Flag className="h-5 w-5" />
                        ) : (
                          <span className="font-mono font-bold">{lesson.order}</span>
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-center gap-x-3 font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
                          <span>{lesson.isReview ? "Review" : `Lesson ${lesson.order}`}</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                            {lesson.estimatedMinutes} min
                          </span>
                          <span className="sr-only">
                            {{ completed: "Completed", current: "Up next", available: "Available", locked: "Locked" }[state]}
                          </span>
                        </p>
                        <h3 className={`mt-0.5 font-display text-lg font-semibold ${state === "locked" ? "text-ink-soft" : "text-navy"}`}>{lesson.title}</h3>
                        <p className="mt-0.5 line-clamp-2 text-sm text-ink-soft">{lesson.objective}</p>
                        {state === "completed" && best != null && <p className="mt-1 text-xs font-semibold text-success">Best first-try score {Math.round(best * 100)}%</p>}
                        {state === "locked" && previous && <p className="mt-1 text-xs text-ink-muted">Opens after {previous.title}.</p>}
                      </div>
                      <div className="flex shrink-0 gap-2">
                        {state === "locked" ? (
                          <Button variant="secondary" size="sm" disabled>
                            <Lock aria-hidden="true" className="h-4 w-4" /> Locked
                          </Button>
                        ) : state === "completed" ? (
                          <>
                            <Button href={sessionHref("lesson", { subject: subject.id, lesson: lesson.id })} variant="ghost" size="sm">
                              Practice
                            </Button>
                            <Button href={href} variant="secondary" size="sm" aria-label={`Review ${lesson.title}`}>
                              <RotateCcw aria-hidden="true" className="h-4 w-4" /> Review
                            </Button>
                          </>
                        ) : (
                          <Button href={href} size="sm" variant={state === "current" ? "primary" : "secondary"} aria-label={`${hasDraft ? "Resume" : "Start"} ${lesson.title}`}>
                            <Play aria-hidden="true" className="h-4 w-4" /> {hasDraft ? "Resume" : "Start"}
                          </Button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
      <p className="mt-10 text-sm text-ink-muted">
        Looking for a course description to share?{" "}
        <Link href="/curriculum" className="font-semibold text-sky-ink hover:underline">
          See the public curriculum pages
        </Link>
        .
      </p>
    </div>
  );
}
