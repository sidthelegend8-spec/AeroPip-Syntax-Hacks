"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Plane } from "@/components/icons";
import { buttonClasses } from "@/components/ui/Button";
import { gateRows } from "@/lib/progress/gates";

// The curve from the taxiway's center line to a gate sign, in a 64 x 60 box whose bottom edge is the middle of the sign.
const LEAD = "M18 26C18 52 26 60 48 60H64";
const lastDrawn = new Map(); // course id -> how far the yellow line reached the last time the learner saw it

/** One course drawn as a taxiway: every lesson is a gate, and the yellow line leads to the next one. */
export function GatePath({ subject, progress, isCurrentSubject, drafts }) {
  const rows = gateRows(subject, progress, { isCurrentSubject, drafts });
  const reached = rows.filter((r) => r.lit).length;
  const [drawn, setDrawn] = useState(() => lastDrawn.get(subject.id) ?? reached);

  // The line rolls on once when a lesson was finished since the last look, then stays still.
  useEffect(() => {
    lastDrawn.set(subject.id, reached);
    const timer = setTimeout(() => setDrawn(reached), 1000);
    return () => clearTimeout(timer);
  }, [subject.id, reached]);

  return (
    <ol className="relative -mt-6 pt-6 sm:-mt-7 sm:pt-7">
      <span aria-hidden="true" className="absolute left-[5px] top-0 h-7 w-[26px] bg-well" />
      {rows[0].lit && <span aria-hidden="true" className="absolute left-[16.75px] top-0 h-7 w-[2.5px] bg-sign" />}
      {rows.map((row, i) => (
        <Gate key={row.id} row={row} next={rows[i + 1]} fresh={reached > drawn && i === reached - 1} />
      ))}
    </ol>
  );
}

function Gate({ row, next, fresh }) {
  const current = row.state === "current";
  const open = row.state !== "locked";
  const body = (
    <>
      <span
        className={`grid shrink-0 place-items-center rounded-[6px] text-lg font-bold ${
          {
            completed: "h-9 w-11 bg-well text-sign ring-[1.5px] ring-inset ring-sign",
            current: `h-11 w-12 bg-sign text-on-sign ${fresh ? "animate-gate-pop" : ""}`,
            available: "h-9 w-11 bg-key text-ink ring-[1.5px] ring-inset ring-edge",
            locked: "h-9 w-11 bg-key text-soft",
          }[row.state]
        }`}
        aria-hidden="true"
      >
        {row.sign}
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block text-balance font-semibold leading-tight ${current ? "text-lg" : "text-[1.04rem]"} ${open ? "text-ink" : "text-soft"}`}>{row.title}</span>
        <span className="mt-1 block text-[0.82rem] leading-snug text-muted">
          {row.note}
          {row.score != null && <span className="sm:hidden">, {row.score}% first try</span>}
        </span>
      </span>
      {row.score != null && (
        <span className="hidden text-right leading-tight sm:block">
          <span className="tabular font-semibold text-ink">{row.score}%</span>
          <span className="mt-0.5 block text-[0.82rem] text-muted">first try</span>
        </span>
      )}
    </>
  );

  return (
    <li className={`relative ${current ? "py-2 [--gate:3.5rem] sm:[--gate:50%]" : "[--gate:50%]"}`}>
      <Taxiway row={row} next={next} fresh={fresh} />
      {current ? (
        <div className="relative ml-16 grid gap-4 rounded-[0.875rem] bg-key p-3.5 shadow-card sm:-mr-2 sm:flex sm:items-center sm:py-7">
          <span className="flex min-w-0 flex-1 items-center gap-3.5">{body}</span>
          <Link href={row.href} className={buttonClasses({ className: "w-full sm:w-auto" })} aria-label={`${row.action}: ${row.label}`}>
            {row.action} <ArrowRight aria-hidden="true" className="h-[1.1rem] w-[1.1rem]" />
          </Link>
        </div>
      ) : open ? (
        <Link href={row.href} aria-label={row.label} className="group relative ml-16 flex min-h-[4.5rem] items-center gap-3.5 rounded-[0.625rem] pr-1 transition-colors hover:bg-key/50 sm:gap-4">
          {body}
        </Link>
      ) : (
        <div className="relative ml-16 flex min-h-[4.5rem] items-center gap-3.5 pr-1 sm:gap-4">
          {body}
          <span className="sr-only">Locked. Complete the lesson before it to open it.</span>
        </div>
      )}
    </li>
  );
}

/** The strip of taxiway beside one gate: dark pavement, the center line, and the curve that leads in. */
function Taxiway({ row, next, fresh }) {
  const line = "absolute left-[16.75px] w-[2.5px]";
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-16">
      <span className={`absolute left-[5px] top-0 w-[26px] bg-well ${next ? "bottom-0" : "h-[calc(var(--gate)-33px)]"}`} />
      <svg viewBox="0 0 64 60" fill="none" className="absolute left-0 top-[calc(var(--gate)-60px)] h-[60px] w-16 overflow-visible">
        <path d={LEAD} stroke="var(--color-well)" strokeWidth="26" />
        <path d={LEAD} stroke="var(--color-edge)" strokeWidth="2.5" />
      </svg>
      {next && <span className={`${line} bottom-0 top-[calc(var(--gate)-34px)] ${next.lit ? "bg-sign" : "bg-edge"}`} />}
      <span className={`${line} top-0 h-[calc(var(--gate)-33px)] ${row.lit ? "bg-sign" : "bg-edge"}`} />
      {row.lit && (
        <svg viewBox="0 0 64 60" fill="none" className="absolute left-0 top-[calc(var(--gate)-60px)] h-[60px] w-16 overflow-visible">
          <path d={LEAD} pathLength="1" stroke="var(--color-sign)" strokeWidth="2.5" className={fresh ? "animate-gate-line" : undefined} />
        </svg>
      )}
      {row.state === "current" && (
        <span className="absolute left-0 top-[calc(var(--gate)-60px)] h-[60px] w-16">
          <span className={`absolute left-0 top-0 text-ink [offset-distance:62%] [offset-path:path('M18_26C18_52_26_60_48_60H64')] ${fresh ? "animate-gate-taxi" : ""}`}>
            <Plane className="h-6 w-6 rotate-90" />
          </span>
        </span>
      )}
    </span>
  );
}
