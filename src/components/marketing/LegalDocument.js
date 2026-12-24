import Link from "next/link";
import { ChevronDown } from "@/components/icons";
import { LEGAL } from "@/lib/legal";

const BODY =
  "grid gap-4 text-[1.05rem] leading-relaxed text-soft [overflow-wrap:anywhere] [&_h3]:mt-3 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-ink [&_ul]:grid [&_ul]:gap-2 [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-ink [&_a]:font-semibold [&_a]:text-link [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-ink";

/** The contact address as a mailto link, or a plain note while LEGAL.email is blank. */
export function ContactEmail() {
  if (!LEGAL.email) return "our contact address (coming soon)";
  return <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>;
}

function Contents({ sections }) {
  return (
    <ol className="grid gap-1 text-sm">
      {sections.map((s, i) => (
        <li key={s.id}>
          <a href={`#${s.id}`} className="flex gap-2 rounded-md py-1.5 text-soft hover:text-ink hover:underline">
            <span className="w-6 shrink-0 tabular-nums text-muted">{i + 1}.</span>
            <span>{s.title}</span>
          </a>
        </li>
      ))}
    </ol>
  );
}

/**
 * A long legal page: numbered sections and an "On this page" list (a sticky sidebar on wide screens,
 * a collapsible box on phones). `sections` is [{ id, title, body }]; numbers follow the order.
 */
export function LegalDocument({ title, intro, sections, related = [] }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <header className="max-w-3xl">
        <p className="font-display text-sm font-medium text-link">Legal</p>
        <h1 className="mt-2 text-4xl font-semibold text-ink">{title}</h1>
        <p className="mt-3 text-sm text-muted">
          Effective {LEGAL.effective} · Last updated {LEGAL.updated}
        </p>
        <div className={`mt-6 ${BODY}`}>{intro}</div>
      </header>

      <div className="mt-10 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14">
        <aside className="hidden lg:block">
          <nav aria-label="On this page" className="sticky top-24">
            <p className="font-display text-sm font-medium text-muted">On this page</p>
            <div className="mt-3">
              <Contents sections={sections} />
            </div>
          </nav>
        </aside>

        <details className="group mb-10 rounded-card bg-card px-4 py-3 shadow-card lg:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-display font-semibold text-ink [&::-webkit-details-marker]:hidden">
            On this page
            <ChevronDown aria-hidden="true" className="h-5 w-5 text-muted transition-transform group-open:rotate-180" />
          </summary>
          <nav aria-label="On this page" className="mt-2 pb-1">
            <Contents sections={sections} />
          </nav>
        </details>

        <div className="grid max-w-3xl gap-12">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-24">
              <h2 id={`${s.id}-title`} className="text-2xl font-semibold text-ink">
                {i + 1}. {s.title}
              </h2>
              <div className={`mt-4 ${BODY}`}>{s.body}</div>
            </section>
          ))}

          {related.length > 0 && (
            <nav aria-label="Related pages" className="rounded-card bg-card p-5 shadow-card">
              <p className="font-display text-sm font-medium text-muted">See also</p>
              <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                {related.map((r) => (
                  <li key={r.href}>
                    <Link href={r.href} className="font-semibold text-link underline underline-offset-2 hover:text-ink">
                      {r.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
