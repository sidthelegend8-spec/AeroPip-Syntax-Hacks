"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight, Crosshair, RotateCcw, X } from "@/components/icons";
import { LABS } from "@/components/lab/labs";
import { CallsCard } from "@/components/calls/CallsCard";
import { subjectIconFor } from "@/components/brand/SubjectIcon";
import { AchievementBadge } from "@/components/progress/AchievementBadge";
import { useProgress } from "@/components/providers/ProgressProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatStrip } from "@/components/ui/StatStrip";
import { greetingName } from "@/lib/auth/learner";
import { reminderFor } from "@/lib/notifications";
import { pickCurrentSubject } from "@/lib/progress/path";
import { PERSISTENCE_COPY } from "@/lib/progress/stores";
import { DailyGoalCard } from "./DailyGoalCard";
import { GatePath } from "./GatePath";
import { OnboardingCard } from "./OnboardingCard";
import { PipCard } from "./PipCard";
import { TallyCard } from "./TallyCard";
import { WelcomeBack } from "./WelcomeBack";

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

  const pip = progress.lessonsCompleted > 0 ? progress.mood : null; // Pip only asks for more once a lesson is finished
  const asleep = pip?.mood === "asleep";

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
      {asleep ? (
        <WelcomeBack
          mood={pip}
          name={name}
          stage={progress.tally.name}
          lessons={progress.lessonsCompleted}
          longest={progress.streak.longest}
          next={nextLesson ? { href: `/learn/${currentSubjectId}/${nextLesson.id}`, label: "Go straight to my lesson" } : { href: "/practice", label: "Go straight to practice" }}
        />
      ) : (
        <header>
          <p className="font-display text-sm font-medium text-muted">Learn</p>
          <h1 className="mt-1 text-3xl font-semibold text-ink sm:text-[2.1rem]">
            {isNew && !name ? "Welcome aboard" : `${timeGreeting()}${name ? `, ${name}` : ""}`}
          </h1>
          <p className="mt-1 text-soft">
            {isNew ? "Your first lesson takes about six minutes." : allDone ? "Every lesson is complete. Practice keeps your knowledge sharp." : `Next up: ${nextLesson.title}.`}
          </p>
        </header>
      )}

      {!profile.onboarded && (
        <div className="mt-6">
          <OnboardingCard />
        </div>
      )}

      {reminder && (
        <div role="status" className="mt-6 flex items-center gap-4 rounded-control bg-card py-2 pl-5 pr-2 shadow-card">
          <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-warn" />
          <p className="flex-1 py-1.5 text-sm text-ink">{reminder.text}</p>
          <button type="button" onClick={dismissReminder} className="grid h-11 w-11 shrink-0 place-items-center rounded-button text-soft hover:bg-key hover:text-ink" aria-label="Dismiss reminder for today">
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid min-w-0 content-start gap-6">
          <CallsCard />
          {pip && !asleep && <PipCard mood={pip} streak={profile.reminders.streak && progress.streak.atRisk ? progress.streak.current : 0} />}
          {!asleep && <ContinueCard subject={currentSubject} lesson={nextLesson} hasDraft={nextLesson && Boolean(drafts[nextLesson.id])} allDone={allDone} />}

          <StatStrip
            stats={[
              { label: "Total XP", value: progress.totalXp },
              { label: "Day streak", value: progress.streak.current, hint: `Longest ${progress.streak.longest}` },
              { label: "Lessons done", value: `${progress.lessonsCompleted}/${totalLessons}` },
              { label: "Concepts mastered", value: `${masteredConcepts}/${totalConcepts}` },
            ]}
          />

          {catalog.subjects.map((subject) => {
            const stats = progress.subjects[subject.id];
            const Icon = subjectIconFor(subject.icon);
            return (
              <Card as="section" key={subject.id} aria-labelledby={`path-${subject.id}`} className="overflow-hidden">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-3.5 border-b border-hair px-4 py-5 sm:px-6">
                  <Icon aria-hidden="true" className="h-8 w-8 text-ink" />
                  <div className="min-w-0 flex-1">
                    <h2 id={`path-${subject.id}`} className="text-[1.35rem] font-semibold leading-tight text-ink">
                      {subject.title}
                    </h2>
                    <p className="mt-0.5 text-sm text-soft">{subject.tagline}</p>
                  </div>
                  <p className="flex w-full flex-wrap gap-x-5 text-sm leading-relaxed text-muted sm:block sm:w-auto sm:text-right">
                    <span className="sm:block">
                      <b className="font-semibold text-ink">
                        {stats.completed} of {stats.total}
                      </b>{" "}
                      lessons
                    </span>
                    <span className="sm:block">
                      <b className="font-semibold text-ink">
                        {stats.mastery.mastered} of {stats.mastery.total}
                      </b>{" "}
                      concepts mastered
                    </span>
                  </p>
                </div>
                <div className="px-4 py-6 sm:px-6 sm:py-7">
                  <GatePath subject={subject} progress={progress} drafts={drafts} isCurrentSubject={subject.id === currentSubjectId} />
                </div>
              </Card>
            );
          })}
        </div>

        <aside className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-6" aria-label="Goals, review and achievements">
          <TallyCard tally={progress.tally} />
          <DailyGoalCard progress={progress} />

          <Card className="p-5">
            <p className="font-display text-sm font-medium text-muted">Review</p>
            <h2 className="mt-1 text-lg font-semibold text-ink">
              {progress.reviewQueue.length > 0
                ? `${progress.reviewQueue.length} question${progress.reviewQueue.length === 1 ? "" : "s"} to review`
                : "Nothing to review yet"}
            </h2>
            <p className="mt-1 text-sm text-soft">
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
                <p className="font-display text-sm font-medium text-muted">Achievements</p>
                <h2 className="mt-1 text-lg font-semibold text-ink">
                  {unlockedCount} of {progress.achievements.length} earned
                </h2>
              </div>
            </div>
            <ul className="mt-4 grid gap-3">
              {recentAchievements.map((a) => (
                <li key={a.id} className="flex items-center gap-3">
                  <AchievementBadge achievement={a} size="sm" />
                  <div className="min-w-0">
                    <p className={`font-display font-semibold ${a.unlockedAt ? "text-ink" : "text-muted"}`}>{a.title}</p>
                    <p className="text-xs leading-snug text-soft">{a.description}</p>
                  </div>
                </li>
              ))}
            </ul>
            <Link href="/progress" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-link hover:underline">
              See all achievements and mastery <ChevronRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </Card>

          <Card className="p-5">
            <p className="font-display text-sm font-medium text-muted">Tools</p>
            <h2 className="mt-1 text-lg font-semibold text-ink">Explore the labs</h2>
            <ul className="mt-3 grid gap-2">
              {LABS.map(({ slug, title, short, icon: Icon }) => (
                <li key={slug}>
                  <Link href={`/tools/${slug}`} className="flex items-center gap-3 rounded-control bg-key px-3 py-2.5 hover:bg-key">
                    <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-link" />
                    <span className="min-w-0">
                      <span className="block font-display font-semibold text-ink">{title}</span>
                      <span className="block text-xs leading-snug text-soft">{short}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          <p className="px-1 text-xs leading-relaxed text-muted">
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
      <section className="rounded-card bg-card p-6 text-ink shadow-lift sm:p-8">
        <p className="font-display text-sm font-medium text-warn">All lessons complete</p>
        <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">You&apos;ve flown the whole route</h2>
        <p className="mt-2 max-w-xl text-soft">Timed practice and mistake review keep the knowledge fresh. Mastery fades without use, so revisit weak concepts every few weeks.</p>
        <Button href="/practice" size="lg" className="mt-6">
          Go to practice <ArrowRight aria-hidden="true" className="h-5 w-5" />
        </Button>
      </section>
    );
  }
  return (
    <section aria-labelledby="continue-title" className="rounded-card bg-sign p-6 text-on-sign shadow-press sm:p-8">
      <p className="text-sm font-medium">
        {subject.shortTitle} · {lesson.isReview ? "Review" : `Lesson ${lesson.order}`} · {lesson.estimatedMinutes} min
      </p>
      <h2 id="continue-title" className="mt-2 max-w-xl text-2xl font-semibold sm:text-3xl">
        {lesson.title}
      </h2>
      <p className="mt-2 max-w-xl">{lesson.objective}</p>
      <Button href={`/learn/${subject.id}/${lesson.id}`} variant="inverse" size="lg" className="mt-6">
        {hasDraft ? "Resume lesson" : "Continue learning"} <ArrowRight aria-hidden="true" className="h-5 w-5" />
      </Button>
    </section>
  );
}
