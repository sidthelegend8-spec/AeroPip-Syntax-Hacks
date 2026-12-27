import { Check, Info, X } from "@/components/icons";

const KINDS = {
  fix: { Icon: X, name: "Fix", tone: "bg-bad text-on-bad" },
  ok: { Icon: Check, name: "Good", tone: "bg-good text-on-good" },
  tip: { Icon: Info, name: "Tip", tone: "bg-key text-link" },
};

/** What was right, wrong or worth adding in a call, one line each. */
export function Marks({ marks }) {
  return (
    <ul className="grid gap-3">
      {marks.map(({ kind, phrase, text }, i) => {
        const { Icon, name, tone } = KINDS[kind];
        return (
          <li key={text} className="flex animate-late items-start gap-3" style={{ animationDelay: `${i * 90}ms` }}>
            <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-chip ${tone}`}>
              <Icon className="h-3.5 w-3.5" />
              <span className="sr-only">{name}: </span>
            </span>
            <p className="leading-relaxed text-soft">
              {phrase && <strong className="font-semibold text-ink">{phrase}: </strong>}
              {text}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
