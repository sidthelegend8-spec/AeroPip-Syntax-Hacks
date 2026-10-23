import { MASTERY_LEVELS } from "@/lib/progress/mastery";

const STYLES = {
  new: "bg-white text-ink-muted ring-line-strong",
  learning: "bg-alert-soft text-navy ring-alert/30",
  practicing: "bg-sky-soft text-navy ring-sky/50",
  mastered: "bg-success text-white ring-success",
};

/** Mastery level as text plus a filled-segment meter, so it never relies on colour alone. */
export function MasteryChip({ level, refreshDue = false }) {
  const order = MASTERY_LEVELS[level].order;
  return (
    <span className={`inline-flex shrink-0 items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${STYLES[level]}`}>
      <span aria-hidden="true" className="flex gap-0.5">
        {[1, 2, 3].map((i) => (
          <span key={i} className={`h-2 w-1.5 rounded-sm ${i <= order ? "bg-current" : "bg-current opacity-25"}`} />
        ))}
      </span>
      {refreshDue ? "Refresher due" : MASTERY_LEVELS[level].label}
    </span>
  );
}
