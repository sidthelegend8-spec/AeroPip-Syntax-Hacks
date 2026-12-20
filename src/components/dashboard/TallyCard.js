import Link from "next/link";
import { ChevronRight, Wrench } from "lucide-react";
import { Tally, withArticle } from "@/components/brand/Tally";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/Progress";
import { TALLY_STAGES } from "@/lib/tally/stage";

/** Tally on the dashboard: today's stage, the next goal, and any A-checks due. */
export function TallyCard({ tally }) {
  const { stage, name, next, checksDue } = tally;
  return (
    <Card as="section" aria-labelledby="tally-title" className="overflow-hidden">
      <div className="bg-gradient-to-b from-sky-soft to-white px-5 pt-4">
        <div className="flex items-center justify-between">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-sky-ink">Tally</p>
          <p className="font-mono text-xs font-bold text-ink-muted">
            Stage {stage + 1} of {TALLY_STAGES.length}
          </p>
        </div>
        <Tally stage={stage} title={`Tally, ${withArticle(name)}`} className="mx-auto h-auto w-full max-w-[16rem]" />
      </div>
      <div className="px-5 pb-5">
        <h2 id="tally-title" className="text-lg font-semibold text-navy">
          Tally is {withArticle(name)}
        </h2>
        {next ? (
          <>
            <p className="mt-1 text-sm text-ink-soft">
              Next, {withArticle(next.name)}. {next.goal}
            </p>
            <div className="mt-3 flex items-center gap-3">
              <ProgressBar value={Math.min(next.current, next.target)} max={next.target} label={`Progress toward ${next.name}`} tone="sky" size="sm" />
              <span className="shrink-0 font-mono text-xs font-bold text-navy">
                {Math.min(next.current, next.target)}/{next.target}
              </span>
            </div>
          </>
        ) : (
          <p className="mt-1 text-sm text-ink-soft">Tally has reached its final stage. Every stage stays earned.</p>
        )}
        <ol className="mt-4 flex gap-1.5" aria-label={`Stage ${stage + 1} of ${TALLY_STAGES.length}`}>
          {TALLY_STAGES.map((s, i) => (
            <li key={s.id} className={`h-1.5 flex-1 rounded-full ${i <= stage ? "bg-sky" : "bg-mist"}`} />
          ))}
        </ol>
        {checksDue > 0 && (
          <Link
            href="/practice/session?mode=weak"
            className="mt-4 flex min-h-11 items-center gap-3 rounded-control bg-amber-soft px-4 py-2.5 text-sm text-navy ring-1 ring-inset ring-amber/50 hover:bg-amber-soft/70"
          >
            <Wrench aria-hidden="true" className="h-4 w-4 shrink-0 text-amber-ink" />
            <span className="flex-1">
              <span className="font-semibold">Due for an A-check.</span> {checksDue} mastered concept{checksDue === 1 ? " needs" : "s need"} a refresher.
            </span>
            <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0" />
          </Link>
        )}
      </div>
    </Card>
  );
}
