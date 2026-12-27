"use client";

import Link from "next/link";
import { ArrowRight, Check } from "@/components/icons";
import { useLogbook } from "@/components/use-logbook";

export function LessonList({ lessons }) {
  const { lessons: read } = useLogbook();
  return (
    <ol className="divide-y divide-hair overflow-hidden rounded-card bg-card shadow-card">
      {lessons.map(({ id, title, summary, minutes }, i) => (
        <li key={id}>
          <Link href={`/lessons/${id}`} className="flex items-center gap-4 px-4 py-4 hover:bg-key sm:px-6">
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-button font-mono font-bold ${read[id] ? "bg-good text-on-good" : "bg-well text-link shadow-sunk"}`}>{read[id] ? <Check /> : i + 1}</span>
            <span className="grid flex-1 gap-0.5">
              <span className="text-lg font-semibold tracking-tight">
                {title}
                {read[id] && <span className="sr-only"> (finished)</span>}
              </span>
              <span className="leading-relaxed text-soft">{summary}</span>
            </span>
            <span className="hidden whitespace-nowrap text-sm text-muted sm:inline">{minutes} min</span>
            <ArrowRight className="h-5 w-5 text-muted" />
          </Link>
        </li>
      ))}
    </ol>
  );
}
