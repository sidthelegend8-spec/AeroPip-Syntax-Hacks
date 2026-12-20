"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BellRing, ChevronRight, Crosshair, Flame, Gauge, Map as MapIcon, Plane, RotateCcw, Trophy, Wind, X, Zap } from "lucide-react";
import { subjectIconFor } from "@/components/brand/SubjectIcon";
import { AchievementBadge } from "@/components/progress/AchievementBadge";
import { useProgress } from "@/components/providers/ProgressProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/Progress";
import { greetingName } from "@/lib/auth/learner";
import { reminderFor } from "@/lib/notifications";
import { pickCurrentSubject } from "@/lib/progress/path";
import { PERSISTENCE_COPY } from "@/lib/progress/stores";
import { DailyGoalCard } from "./DailyGoalCard";
import { LearningPath } from "./LearningPath";
import { OnboardingCard } from "./OnboardingCard";
import { TallyCard } from "./TallyCard";

const DISMISS_KEY = "contrail.reminder.dismissed";

function timeGreeting() {
  const h = new Date().getHours();
  return h < 5 ? "Good evening" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function readDismissed() {
  try {
    return window.localStorage.getItem(DISMISS_KEY);
  } catch {
    return null;
  }
}

export function Dashboard() {
  const { progress, profile, catalog, drafts, learner, mode, today } = useProgress();
  const [dismissedDay, setDismissedDay] = useState(readDismissed);

  const currentSubjectId = pickCurrentSubject(catalog.subjects, progress.completedLessonIds, progress.lastActiveSubjectId);
  const currentSubject = catalog.subjects.find((s) => s.id === currentSubjectId);
  const nextLesson = currentSubject.lessons.find((l) => !progress.completedLessonIds.has(l.id));
  const allDone = catalog.subjects.every((s) => s.lessonIds.every((id) => progress.completedLessonIds.has(id)));
  const totalLessons = catalog.subjects.reduce((n, s) => n + s.lessonIds.length, 0);
  const masteredConcepts = Object.values(progress.concepts).filter((c) => c.level === "mastered").length;
  const totalConcepts = Object.keys(progress.concepts).length;
  const name = greetingName(learner);
  const isNew = progress.lessonsCompleted === 0 && progress.answered === 0;

  const reminder = dismissedDay !== today ? reminderFor(progress, profile) : null;

  const dismissReminder = () => {
    try {
      window.localStorage.setItem(DISMISS_KEY, today);
    } catch {
      // Dismissal is a convenience; if storage is blocked the reminder simply returns next visit.
    }
    setDismissedDay(today);
  };

  const recentAchievements = [...progress.achievements]
    .sort((a, b) => (b.unlockedAt ?? "").localeCompare(a.unlockedAt ?? ""))
    .slice(0, 4);
  const unlockedCount = progress.achievements.filter((a) => a.unlockedAt).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">Learn</p>
          <h1 className="mt-1 text-3xl font-semibold text-navy sm:text-[2.1rem]">
            {isNew && !name ? "Welcome aboard" : `${timeGreeting()}${name ? `, ${name}` : ""}`}
          </h1>
          <p className="mt-1 text-ink-soft">
            {isNew ? "Your first lesson takes about six minutes." : allDone ? "Every lesson is complete. Practice keeps your knowledge sharp." : `Next up: ${nextLesson.title}.`}
          </p>
        </div>
      </header>

      {!profile.onboarded && (
        <div className="mt-6">
          <OnboardingCard />
        </div>
      )}

      {reminder && (
        <div role="status" className="mt-6 flex items-start gap-3 rounded-control bg-amber-soft px-4 py-3 ring-1 ring-inset ring-amber/50">
          <BellRing aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-amber-ink" />
          <p className="flex-1 text-sm text-navy">{reminder.text}</p>
          <button type="button" onClick={dismissReminder} className="-m-1 grid h-9 w-9 place-items-center rounded-lg hover:bg-white/60" aria-label="Dismiss reminder for today">
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid min-w-0 content-start gap-6">
          <ContinueCard subject={currentSubject} lesson={nextLesson} hasDraft={nextLesson && Boolean(drafts[nextLesson.id])} allDone={allDone} />

          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatTile icon={Zap} iconClass="text-sky-ink" label="Total XP" value={progress.totalXp} />
            <StatTile
              icon={Flame}
              iconClass={progress.streak.activeToday ? "text-amber-ink" : "text-ink-muted"}
              label="Day streak"
              value={progress.streak.current}
              hint={`Longest ${progress.streak.longest}`}
            />
            <StatTile icon={Plane} iconClass="text-success" label="Lessons done" value={`${progress.lessonsCompleted}/${totalLessons}`} />
            <StatTile icon={Gauge} iconClass="text-navy" label="Concepts mastered" value={`${masteredConcepts}/${totalConcepts}`} />
          </dl>

          {catalog.subjects.map((subject) => {
            const stats = progress.subjects[subject.id];
            const Icon = subjectIconFor(subject.icon);
            return (
              <Card as="section" key={subject.id} aria-labelledby={`path-${subject.id}`} className="overflow-hidden">
                <div className="flex flex-wrap items-center gap-4 border-b border-line bg-gradient-to-b from-mist to-white px-5 py-4 sm:px-6">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-control bg-navy text-sky">
                    <Icon aria-hidden="true" className="h-6 w-6" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 id={`path-${subject.id}`} className="text-xl font-semibold text-navy">
                      {subject.title}
                    </h2>
                    <p className="text-sm text-ink-soft">{subject.tagline}</p>
                  </div>
                  <div className="grid w-full gap-2 sm:w-56">
                    <div className="flex justify-between text-xs">
                      <span className="text-ink-soft">Completed</span>
                      <span className="font-mono font-bold text-navy">{stats.percentComplete}%</span>
                    </div>
                    <ProgressBar value={stats.completed} max={stats.total} label={`${subject.title} lessons completed`} tone="success" size="sm" />
                    <div className="flex justify-between text-xs">
                      <span className="text-ink-soft">Mastery</span>
                      <span className="font-mono font-bold text-navy">
                        {stats.mastery.mastered}/{stats.mastery.total} concepts
                      </span>
                    </div>
                    <ProgressBar value={stats.mastery.mastered} max={stats.mastery.total} label={`${subject.title} concepts mastered`} tone="sky" size="sm" />
                  </div>
                </div>
                <div className="px-4 py-6 sm:px-8">
                  <LearningPath subject={subject} progress={progress} drafts={drafts} isCurrentSubject={subject.id === currentSubjectId} />
                </div>
              </Card>
            );
          })}
        </div>

        <aside className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-6" aria-label="Goals, review and achievements">
          <TallyCard tally={progress.tally} />
          <DailyGoalCard progress={progress} />

          <Card className="p-5">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">Review</p>
            <h2 className="mt-1 text-lg font-semibold text-navy">
              {progress.reviewQueue.length > 0
                ? `${progress.reviewQueue.length} question${progress.reviewQueue.length === 1 ? "" : "s"} to review`
                : "Nothing to review yet"}
            </h2>
            <p className="mt-1 text-sm text-ink-soft">
              {progress.reviewQueue.length > 0
                ? "Questions you missed wait here until you answer them correctly in a later session."
                : "When you miss a question, it lands here so you can come back to it."}
            </p>
            <div className="mt-4 grid gap-2">
              {progress.reviewQueue.length > 0 ? (
                <Button href="/practice/session?mode=review" variant="dark" block>
                  <RotateCcw aria-hidden="true" className="h-4 w-4" /> Review mistakes
                </Button>
              ) : (
                <Button variant="dark" block disabled>
                  <RotateCcw aria-hidden="true" className="h-4 w-4" /> Review mistakes
                </Button>
              )}
              <Button href={progress.weakConcepts.length > 0 ? "/practice/session?mode=weak" : "/practice"} variant="secondary" block>
                <Crosshair aria-hidden="true" className="h-4 w-4" /> {progress.weakConcepts.length > 0 ? "Practice weak areas" : "Open practice center"}
              </Button>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">Achievements</p>
                <h2 className="mt-1 text-lg font-semibold text-navy">
                  {unlockedCount} of {progress.achievements.length} earned
                </h2>
              </div>
              <Trophy aria-hidden="true" className="h-6 w-6 text-amber-ink" />
            </div>
            <ul className="mt-4 grid gap-3">
              {recentAchievements.map((a) => (
                <li key={a.id} className="flex items-center gap-3">
                  <AchievementBadge achievement={a} size="sm" />
                  <div className="min-w-0">
                    <p className={`font-display font-semibold ${a.unlockedAt ? "text-navy" : "text-ink-muted"}`}>{a.title}</p>
                    <p className="text-xs leading-snug text-ink-soft">{a.description}</p>
                  </div>
                </li>
              ))}
            </ul>
            <Link href="/progress" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-sky-ink hover:underline">
              See all achievements and mastery <ChevronRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </Card>

          <Card className="p-5">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">Tools</p>
            <h2 className="mt-1 text-lg font-semibold text-navy">Explore the labs</h2>
            <ul className="mt-3 grid gap-2">
              {[
                { href: "/tools/four-forces", label: "Four forces lab", text: "Power, angle of attack and the four forces", icon: Wind },
                { href: "/tools/route-planner", label: "Route planner", text: "Course, wind, time and fuel for a practice leg", icon: MapIcon },
              ].map(({ href, label, text, icon: Icon }) => (
                <li key={href}>
                  <Link href={href} className="flex items-center gap-3 rounded-control bg-mist px-3 py-2.5 hover:bg-sky-soft">
                    <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-sky-ink" />
                    <span className="min-w-0">
                      <span className="block font-display font-semibold text-navy">{label}</span>
                      <span className="block text-xs leading-snug text-ink-soft">{text}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          <p className="px-1 text-xs leading-relaxed text-ink-muted">
            {PERSISTENCE_COPY[mode] ?? PERSISTENCE_COPY.local}{" "}
            <Link href="/settings" className="underline underline-offset-2">
              Manage data
            </Link>
          </p>
        </aside>
      </div>
    </div>
  );
}

function ContinueCard({ subject, lesson, hasDraft, allDone }) {
  if (allDone || !lesson) {
    return (
      <section className="rounded-card bg-navy bg-graticule p-6 text-cloud shadow-lift sm:p-8">
        <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-amber">All lessons complete</p>
        <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">You&apos;ve flown the whole route</h2>
        <p className="mt-2 max-w-xl text-cloud/75">Timed practice and mistake review keep the knowledge fresh. Mastery fades without use, so revisit weak concepts every few weeks.</p>
        <Button href="/practice" size="lg" className="mt-6">
          Go to practice <ArrowRight aria-hidden="true" className="h-5 w-5" />
        </Button>
      </section>
    );
  }
  return (
    <section aria-labelledby="continue-title" className="relative overflow-hidden rounded-card bg-navy bg-graticule p-6 text-cloud shadow-lift sm:p-8">
      <svg aria-hidden="true" viewBox="0 0 300 120" className="pointer-events-none absolute -right-6 top-4 hidden w-80 opacity-60 sm:block">
        <path d="M0 100 C 80 100, 120 30, 220 30 S 290 60, 300 50" fill="none" stroke="var(--color-sky)" strokeWidth="2" strokeDasharray="3 8" />
        <circle cx="220" cy="30" r="5" fill="var(--color-amber)" />
      </svg>
      <p className="relative font-display text-xs font-semibold uppercase tracking-[0.16em] text-sky">
        {subject.shortTitle} · {lesson.isReview ? "Review" : `Lesson ${lesson.order}`} · {lesson.estimatedMinutes} min
      </p>
      <h2 id="continue-title" className="relative mt-2 max-w-xl text-2xl font-semibold sm:text-3xl">
        {lesson.title}
      </h2>
      <p className="relative mt-2 max-w-xl text-cloud/75">{lesson.objective}</p>
      <Button href={`/learn/${subject.id}/${lesson.id}`} size="lg" className="relative mt-6">
        {hasDraft ? "Resume lesson" : "Continue learning"} <ArrowRight aria-hidden="true" className="h-5 w-5" />
      </Button>
    </section>
  );
}

function StatTile({ icon: Icon, iconClass, label, value, hint }) {
  return (
    <div className="rounded-card border border-line bg-white p-4 shadow-card">
      <dt className="flex items-center gap-1.5 text-xs font-medium text-ink-soft">
        <Icon aria-hidden="true" className={`h-4 w-4 ${iconClass}`} />
        {label}
      </dt>
      <dd className="mt-1.5 font-mono text-2xl font-bold text-navy tabular">{value}</dd>
      {hint && <dd className="text-xs text-ink-muted">{hint}</dd>}
    </div>
  );
}
