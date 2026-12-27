"use client";

import Link from "next/link";
import { ArrowRight, Check } from "@/components/icons";
import { useLogbook } from "@/components/use-logbook";

export function MissionList({ missions }) {
  const { missions: flown } = useLogbook();
  const next = missions.find((m) => !flown[m.id])?.id;
  return (
    <ol className="grid gap-3 md:grid-cols-2">
      {missions.map(({ id, title, place, summary, calls }, i) => (
        <li key={id}>
          <Link href={`/radio/${id}`} className={`group flex h-full items-start gap-4 rounded-card p-5 transition-colors ${id === next ? "bg-sign text-on-sign hover:bg-link" : "bg-card shadow-card hover:bg-key"}`}>
            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-button font-mono text-lg font-bold ${id === next ? "bg-on-sign text-sign" : "bg-well text-link shadow-sunk"}`}>
              {flown[id] ? <Check /> : i + 1}
            </span>
            <span className="grid flex-1 gap-1">
              <span className="text-xl font-semibold tracking-tight">
                {title}
                {flown[id] && <span className="sr-only"> (flown)</span>}
              </span>
              <span className={`leading-relaxed ${id === next ? "" : "text-soft"}`}>{summary}</span>
              <span className={`text-sm ${id === next ? "" : "text-muted"}`}>
                {calls} calls. {place}
              </span>
            </span>
            <ArrowRight className="mt-3 h-5 w-5" />
          </Link>
        </li>
      ))}
    </ol>
  );
}
