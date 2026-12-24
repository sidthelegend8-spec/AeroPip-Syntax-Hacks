"use client";

export function NumericQuestion({ question, response, onChange, result, onSubmit }) {
  const locked = Boolean(result);
  const inputId = `${question.id}-input`;
  const tone = !locked ? "ring-rim focus-within:ring-2 focus-within:ring-sign" : result.correct ? "ring-2 ring-good bg-good-bg" : "ring-2 ring-bad bg-bad-bg";
  return (
    <div className="grid gap-5">
      {question.given?.length > 0 && (
        <dl className="grid gap-px overflow-hidden rounded-control bg-shape ring-1 ring-hair sm:grid-cols-2">
          {question.given.map((g) => (
            <div key={g.label} className="flex items-baseline justify-between gap-4 bg-card px-4 py-3">
              <dt className="text-sm text-soft">{g.label}</dt>
              <dd className="font-mono font-bold text-ink tabular">{g.value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div>
        <label htmlFor={inputId} className="font-display text-sm font-medium text-muted">
          Your answer
        </label>
        <div className={`mt-2 flex h-16 items-center gap-3 rounded-control bg-card px-4 ring-1 ring-inset transition-shadow ${tone}`}>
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
            className="min-w-0 flex-1 bg-transparent font-mono text-2xl font-bold text-ink tabular outline-none placeholder:text-muted/60"
            placeholder="0"
            aria-describedby={`${inputId}-unit`}
          />
          <span id={`${inputId}-unit`} className="font-display text-lg font-semibold text-soft">
            {question.unit}
          </span>
        </div>
        {locked && result.invalid && <p className="mt-2 text-sm text-bad">That wasn&apos;t a number we could read. Use digits only, like 45 or 4.5.</p>}
      </div>
    </div>
  );
}
