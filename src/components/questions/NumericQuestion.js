"use client";

export function NumericQuestion({ question, response, onChange, result, onSubmit }) {
  const locked = Boolean(result);
  const inputId = `${question.id}-input`;
  const tone = !locked ? "ring-line-strong focus-within:ring-2 focus-within:ring-sky" : result.correct ? "ring-2 ring-success bg-success-soft" : "ring-2 ring-alert bg-alert-soft";
  return (
    <div className="grid gap-5">
      {question.given?.length > 0 && (
        <dl className="grid gap-px overflow-hidden rounded-control bg-line ring-1 ring-line sm:grid-cols-2">
          {question.given.map((g) => (
            <div key={g.label} className="flex items-baseline justify-between gap-4 bg-white px-4 py-3">
              <dt className="text-sm text-ink-soft">{g.label}</dt>
              <dd className="font-mono font-bold text-navy tabular">{g.value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div>
        <label htmlFor={inputId} className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
          Your answer
        </label>
        <div className={`mt-2 flex h-16 items-center gap-3 rounded-control bg-white px-4 ring-1 ring-inset transition-shadow ${tone}`}>
          <input
            id={inputId}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            spellCheck={false}
            value={response ?? ""}
            disabled={locked}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onSubmit?.();
              }
            }}
            className="min-w-0 flex-1 bg-transparent font-mono text-2xl font-bold text-navy tabular outline-none placeholder:text-ink-muted/60"
            placeholder="0"
            aria-describedby={`${inputId}-unit`}
          />
          <span id={`${inputId}-unit`} className="font-display text-lg font-semibold text-ink-soft">
            {question.unit}
          </span>
        </div>
        {locked && result.invalid && <p className="mt-2 text-sm text-alert">That wasn&apos;t a number we could read. Use digits only, like 45 or 4.5.</p>}
      </div>
    </div>
  );
}
