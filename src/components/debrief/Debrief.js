"use client";

import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { logbook, useLogbook } from "@/components/use-logbook";
import { debrief, missedOf } from "@/lib/debrief";

const SHOWN = 4;

function Score({ name, right, tried }) {
  return (
    <div>
      <dt className="text-soft">{name}</dt>
      <dd className="mt-1 text-4xl font-semibold tracking-tight tabular">
        {tried ? right : 0}
        <span className="text-2xl text-muted"> of {tried}</span>
      </dd>
    </div>
  );
}

function Step({ step: { href, title, why, minutes }, first }) {
  return (
    <Link href={href} className={`flex items-center gap-4 rounded-control p-4 transition-colors ${first ? "bg-sign text-on-sign hover:bg-link" : "bg-card shadow-card hover:bg-key"}`}>
      <span className="grid flex-1 gap-0.5">
        <span className="text-lg font-semibold leading-snug">{title}</span>
        <span className={`leading-snug ${first ? "" : "text-soft"}`}>{why}</span>
      </span>
      <span className={`whitespace-nowrap text-sm ${first ? "" : "text-muted"}`}>{minutes} min</span>
      <ArrowRight />
    </Link>
  );
}

/** What went wrong, what goes well, and where to go next. */
export function Debrief({ catalog }) {
  const { flown, calls, answers, work, strong, steps } = debrief(useLogbook(), catalog);

  if (!flown) {
    return (
      <div className="grid content-start justify-items-start gap-5 rounded-card bg-card p-6 shadow-card">
        <h2 className="text-2xl font-semibold">Nothing to debrief yet</h2>
        <p className="leading-relaxed text-soft">Make a few radio calls or load an airplane first. Then this page shows which parts went wrong, and what to practice.</p>
        <div className="flex flex-wrap gap-3">
          <Button href="/radio/first-call">Make your first radio call</Button>
          <Button href="/load" look="secondary">
            Load the airplane
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid content-start gap-9">
      <dl className="grid grid-cols-2 gap-5">
        <Score name="Radio calls right the first time" {...calls} />
        <Score name="Questions right the first time" {...answers} />
      </dl>

      <section aria-labelledby="work">
        <h2 id="work" className="text-2xl font-semibold">
          What to work on
        </h2>
        {work.length === 0 ? (
          <p className="mt-2 leading-relaxed text-soft">Nothing right now. A part you miss shows up here until you get it right twice in a row.</p>
        ) : (
          <ul className="mt-3 divide-y divide-hair">
            {work.slice(0, SHOWN).map((item) => (
              <li key={item.kind + item.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
                <span className="font-semibold first-letter:uppercase">{item.label}</span>
                <span className="flex items-center gap-3 text-soft">
                  {missedOf(item)}
                  <span aria-hidden="true" className="flex gap-1">
                    {Array.from({ length: item.of }, (_, i) => (
                      <span key={i} className={`h-3.5 w-1.5 rounded-sm ${i < item.missed ? "bg-bad" : "bg-good"}`} />
                    ))}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {strong.length > 0 && (
        <section aria-labelledby="strong">
          <h2 id="strong" className="text-2xl font-semibold">
            What goes well
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {strong.slice(0, 6).map((item) => (
              <li key={item.kind + item.id} className="rounded-chip bg-good-bg px-3 py-1.5 font-semibold text-good">
                <span className="inline-block first-letter:uppercase">{item.label}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {steps.length > 0 && (
        <section aria-labelledby="next">
          <h2 id="next" className="text-2xl font-semibold">
            Where to go next
          </h2>
          <ol className="mt-3 grid gap-2">
            {steps.slice(0, 3).map((step, i) => (
              <li key={step.href}>
                <Step step={step} first={i === 0} />
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hair pt-4">
        <p className="text-sm text-muted">Your logbook is only in this browser.</p>
        <ConfirmButton size="sm" sure="Really erase everything?" onConfirm={logbook.clear}>
          Erase my logbook
        </ConfirmButton>
      </div>
    </div>
  );
}
