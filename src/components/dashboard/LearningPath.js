"use client";

import Link from "next/link";
import { Check, Compass, Flag, Lock, Plane } from "lucide-react";
import { lessonStates } from "@/lib/progress/path";

const ROW = 100;
const NODE = 60;
const OFFSETS = [0, 36, 58, 36, 0, 36, 58, 36, 0, 36];
const LABEL_X = 58 + NODE + 26;

function nodeCenter(i) {
  return { x: OFFSETS[i % OFFSETS.length] + NODE / 2, y: i * ROW + NODE / 2 };
}

/** One subject drawn as a flight route: lessons are waypoints joined by route legs. */
export function LearningPath({ subject, progress, isCurrentSubject, drafts }) {
  const states = lessonStates(subject.lessonIds, progress.completedLessonIds, { isCurrentSubject });
  const height = (subject.lessons.length - 1) * ROW + NODE;

  return (
    <div className="relative" style={{ height }}>
      <svg className="pointer-events-none absolute left-0 top-0" width={LABEL_X} height={height} aria-hidden="true">
        {subject.lessons.slice(1).map((_, idx) => {
          const a = nodeCenter(idx);
          const b = nodeCenter(idx + 1);
          const done = states[idx].state === "completed" && states[idx + 1].state === "completed";
          const lit = states[idx].state === "completed";
          return (
            <path
              key={idx}
              d={`M${a.x} ${a.y} C ${a.x} ${a.y + ROW / 2}, ${b.x} ${b.y - ROW / 2}, ${b.x} ${b.y}`}
              fill="none"
              stroke={done ? "var(--color-success)" : lit ? "var(--color-sky)" : "var(--color-line-strong)"}
              strokeWidth={done || lit ? 4 : 3}
              strokeDasharray={done ? undefined : "2 9"}
              strokeLinecap="round"
            />
          );
        })}
      </svg>

      <ol className="relative">
        {subject.lessons.map((lesson, i) => {
          const { state } = states[i];
          const center = nodeCenter(i);
          const hasDraft = Boolean(drafts[lesson.id]);
          const best = progress.lessons[lesson.id]?.bestAccuracy;
          const href = `/learn/${subject.id}/${lesson.id}`;
          const unlocked = state !== "locked";
          const status = {
            completed: "completed",
            current: hasDraft ? "in progress" : "up next",
            available: "available",
            locked: "locked",
          }[state];

          const node = (
            <span
              className={`relative grid place-items-center rounded-full transition-transform duration-200 group-hover:scale-105 ${
                {
                  completed: "bg-success text-white shadow-[inset_0_-4px_0_rgb(0_0_0/0.18)]",
                  current: "bg-sky text-navy shadow-[inset_0_-4px_0_rgb(11_31_51/0.2)]",
                  available: "bg-white text-sky-ink ring-[3px] ring-inset ring-sky",
                  locked: "bg-mist text-ink-muted ring-2 ring-inset ring-line-strong",
                }[state]
              }`}
              style={{ width: NODE, height: NODE }}
            >
              {state === "current" && <span className="absolute -inset-2 animate-[ping_2.4s_ease-out_infinite] rounded-full bg-sky/25 motion-reduce:hidden" />}
              {state === "current" && <span className="absolute -inset-2 rounded-full ring-2 ring-sky/50" />}
              {state === "completed" ? (
                <Check aria-hidden="true" className="h-7 w-7" strokeWidth={3} />
              ) : state === "locked" ? (
                <Lock aria-hidden="true" className="h-5 w-5" />
              ) : lesson.isReview ? (
                <Flag aria-hidden="true" className="h-6 w-6" />
              ) : state === "current" ? (
                subject.icon === "compass" ? <Compass aria-hidden="true" className="h-7 w-7" /> : <Plane aria-hidden="true" className="h-7 w-7" />
              ) : (
                <span className="font-mono text-lg font-bold">{lesson.order}</span>
              )}
            </span>
          );

          const label = (
            <span className="block min-w-0">
              <span className="block font-display text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                {lesson.isReview ? "Review" : `Lesson ${lesson.order}`} · {lesson.estimatedMinutes} min
              </span>
              <span className={`mt-0.5 block font-display text-[1.05rem] font-semibold leading-tight ${unlocked ? "text-navy" : "text-ink-muted"}`}>
                {lesson.title}
              </span>
              {state === "current" && (
                <span className="mt-1.5 inline-flex rounded-full bg-sky px-2.5 py-0.5 font-display text-xs font-bold uppercase tracking-wider text-navy">
                  {hasDraft ? "Resume" : "Start"}
                </span>
              )}
              {state === "available" && (
                <span className="mt-1.5 inline-flex rounded-full bg-sky-soft px-2.5 py-0.5 font-display text-xs font-bold uppercase tracking-wider text-sky-ink">
                  {hasDraft ? "Resume" : "Available"}
                </span>
              )}
              {state === "completed" && best != null && (
                <span className="mt-1 block text-xs text-ink-soft">Best first-try score {Math.round(best * 100)}%</span>
              )}
            </span>
          );

          return (
            <li key={lesson.id} className="absolute left-0 right-0" style={{ top: center.y - NODE / 2, height: NODE }}>
              {unlocked ? (
                <Link
                  href={href}
                  aria-label={`${lesson.isReview ? "Review" : `Lesson ${lesson.order}`}: ${lesson.title}, ${status}`}
                  className="group flex h-full items-center rounded-full"
                >
                  <span className="shrink-0" style={{ marginLeft: OFFSETS[i % OFFSETS.length], width: LABEL_X - OFFSETS[i % OFFSETS.length] }}>
                    {node}
                  </span>
                  {label}
                </Link>
              ) : (
                <div className="flex h-full items-center" aria-label={`Lesson ${lesson.order}: ${lesson.title}, locked. Complete the previous lesson to unlock it.`}>
                  <span className="shrink-0" style={{ marginLeft: OFFSETS[i % OFFSETS.length], width: LABEL_X - OFFSETS[i % OFFSETS.length] }}>
                    {node}
                  </span>
                  {label}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
