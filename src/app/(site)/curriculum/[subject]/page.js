import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookMarked, CircleCheck, Clock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { getSubject, getSubjects, lessonQuestions } from "@/content";
import { CurriculumSkeleton } from "@/components/marketing/CurriculumSkeleton";
import { SITE, pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return getSubjects().map((s) => ({ subject: s.id }));
}

export async function generateMetadata({ params }) {
  const { subject: id } = await params;
  const s = getSubject(id);
  if (!s) return {};
  return pageMetadata({
    title: `${s.title} course`,
    description: `${s.description} ${s.lessons.length} free interactive lessons.`,
    path: `/curriculum/${s.id}`,
  });
}

export default function SubjectPage({ params }) {
  return (
    <Suspense fallback={<CurriculumSkeleton />}>
      <SubjectContent params={params} />
    </Suspense>
  );
}

async function SubjectContent({ params }) {
  const { subject: id } = await params;
  const s = getSubject(id);
  if (!s) notFound();
  const refs = [...new Map(s.lessons.flatMap((l) => l.references).map((r) => [r.docId ?? r.title, r])).values()];
  const questionCount = s.lessons.reduce((n, l) => n + lessonQuestions(l).length + l.practiceQuestions.length, 0);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: s.title,
    description: s.description,
    url: `${SITE.url}/curriculum/${s.id}`,
    provider: { "@type": "Organization", name: SITE.name, url: SITE.url },
    isAccessibleForFree: true,
    inLanguage: "en",
    educationalLevel: "Beginner",
    teaches: s.outcomes,
    hasPart: s.lessons.map((l) => ({ "@type": "LearningResource", name: l.title, url: `${SITE.url}/curriculum/${s.id}/${l.id}` })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="bg-navy bg-graticule text-cloud">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <nav aria-label="Breadcrumb" className="text-sm text-cloud/60">
            <Link href="/curriculum" className="hover:text-cloud hover:underline">
              Curriculum
            </Link>{" "}
            / <span className="text-cloud/90">{s.title}</span>
          </nav>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight sm:text-5xl">{s.title}</h1>
          <p className="mt-4 max-w-2xl text-lg text-cloud/75">{s.description}</p>
          <p className="mt-4 text-sm text-cloud/60">
            {s.lessons.length} lessons · {questionCount} original practice questions · Free, no account needed
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href={`/learn/${s.id}/${s.lessons[0].id}`} size="lg">
              Start lesson 1 <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </Button>
            <Button href="/learn" size="lg" variant="ghost-light" className="ring-1 ring-inset ring-white/20">
              Open your dashboard
            </Button>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_20rem] lg:py-20">
        <section aria-labelledby="lessons-title">
          <h2 id="lessons-title" className="text-2xl font-semibold text-navy">
            Lessons
          </h2>
          <ol className="mt-6 grid gap-4">
            {s.lessons.map((l) => (
              <li key={l.id} className="rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
                <div className="flex items-start gap-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-navy font-mono font-bold text-sky">{l.order}</span>
                  <div className="min-w-0">
                    <h3 className="text-xl font-semibold text-navy">
                      <Link href={`/curriculum/${s.id}/${l.id}`} className="hover:underline">
                        {l.title}
                      </Link>
                    </h3>
                    <p className="mt-1 text-ink-soft">{l.objective}</p>
                    {l.concepts.length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {l.concepts.map((c) => (
                          <li key={c.id} className="rounded-full bg-mist px-3 py-1 text-xs font-medium text-navy">
                            {c.label}
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-ink-muted">
                      <Clock aria-hidden="true" className="h-3.5 w-3.5" /> About {l.estimatedMinutes} minutes
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <aside className="grid content-start gap-6">
          <section aria-labelledby="outcomes-title" className="rounded-card border border-line bg-white p-5 shadow-card">
            <h2 id="outcomes-title" className="font-display text-lg font-semibold text-navy">
              You&apos;ll be able to
            </h2>
            <ul className="mt-3 grid gap-2">
              {s.outcomes.map((o) => (
                <li key={o} className="flex gap-2 text-sm text-navy">
                  <CircleCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  {o}
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="refs-title" className="rounded-card border border-line bg-white p-5 shadow-card">
            <h2 id="refs-title" className="flex items-center gap-2 font-display text-lg font-semibold text-navy">
              <BookMarked aria-hidden="true" className="h-5 w-5 text-sky-ink" /> References
            </h2>
            <ul className="mt-3 grid gap-3 text-sm">
              {refs.map((r) => (
                <li key={r.url + r.title}>
                  <a href={r.url} className="font-medium text-sky-ink hover:underline" rel="noopener noreferrer" target="_blank">
                    {r.title}
                  </a>
                  {r.docId && <span className="block text-xs text-ink-muted">{r.docId}</span>}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-ink-muted">
              Lessons are original explanations written for beginners. They are organized with the Private Pilot ACS in mind but are not FAA-approved training.
            </p>
          </section>
        </aside>
      </div>
    </>
  );
}
