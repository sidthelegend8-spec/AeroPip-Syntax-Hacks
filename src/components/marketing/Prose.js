/** Simple long-form text layout for legal and information pages. */
export function Prose({ eyebrow, title, updated, children }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-sky-ink">{eyebrow}</p>
      <h1 className="mt-2 text-4xl font-semibold text-navy">{title}</h1>
      {updated && <p className="mt-2 text-sm text-ink-muted">Last updated {updated}</p>}
      <div className="mt-8 grid gap-4 text-[1.05rem] leading-relaxed text-ink-soft [&_h2]:mt-6 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-navy [&_ul]:grid [&_ul]:gap-2 [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-navy [&_a]:font-semibold [&_a]:text-sky-ink [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-navy [overflow-wrap:anywhere]">
        {children}
      </div>
    </div>
  );
}
