/** A quiet row of numbers in one card. */
export function StatStrip({ stats, className = "" }) {
  return (
    <dl className={`grid gap-y-5 rounded-card bg-card py-[1.125rem] shadow-card ${stats.length === 3 ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-4"} ${className}`}>
      {stats.map(({ label, value, hint }) => (
        <div key={label} className={`border-hair px-[1.125rem] sm:border-l sm:px-6 sm:first:border-l-0 ${stats.length === 3 ? "not-first:border-l" : "even:border-l"}`}>
          <dt className="text-[0.82rem] text-muted">{label}</dt>
          <dd className="tabular mt-1 text-[1.65rem] font-semibold leading-tight tracking-[-0.03em] text-ink">{value}</dd>
          {hint && <dd className="text-[0.82rem] text-muted">{hint}</dd>}
        </div>
      ))}
    </dl>
  );
}
