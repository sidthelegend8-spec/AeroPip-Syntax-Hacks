import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookMarked, Clock, ListChecks, Target } from "lucide-react";
import { FORMAT_LABELS } from "@/components/questions/answer-text";
import { Button } from "@/components/ui/Button";
import { RichText } from "@/components/ui/RichText";
import { getLesson, getSubject, getSubjects, lessonQuestions } from "@/content";
import { CurriculumSkeleton } from "@/components/marketing/CurriculumSkeleton";
import { SITE, pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return getSubjects().flatMap((s) => s.lessons.map((l) => ({ subject: s.id, lesson: l.id })));
}

export async function generateMetadata({ params }) {
  const { subject, lesson } = await params;
  const s = getSubject(subject);
  const l = getLesson(subject, lesson);
  if (!s || !l) return {};
  return pageMetadata({
    title: `${l.title}: ${s.title} lesson ${l.order}`,
    description: `${l.objective} A free, interactive ${l.estimatedMinutes}-minute lesson with practice questions.`,
    path: `/curriculum/${s.id}/${l.id}`,
  });
}

export default function LessonOverviewPage({ params }) {
  return (
    <Suspense fallback={<CurriculumSkeleton />}>
      <LessonOverview params={params} />
    </Suspense>
  );
}

async function LessonOverview({ params }) {
  const { subject, lesson } = await params;
  const s = getSubject(subject);
  const l = getLesson(subject, lesson);
  if (!s || !l) notFound();
  const i = s.lessons.findIndex((x) => x.id === l.id);
  const prev = s.lessons[i - 1];
  const next = s.lessons[i + 1];
  const formats = [...new Set(lessonQuestions(l).map((q) => FORMAT_LABELS[q.format]))];
  const firstConcept = l.steps.find((st) => st.type === "concept");
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LearningResource",
        name: l.title,
        description: l.objective,
        url: `${SITE.url}/curriculum/${s.id}/${l.id}`,
        learningResourceType: "Interactive lesson",
        isAccessibleForFree: true,
        timeRequired: `PT${l.estimatedMinutes}M`,
        isPartOf: { "@type": "Course", name: s.title, url: `${SITE.url}/curriculum/${s.id}` },
        teaches: l.concepts.map((c) => c.label),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Curriculum", item: `${SITE.url}/curriculum` },
          { "@type": "ListItem", position: 2, name: s.title, item: `${SITE.url}/curriculum/${s.id}` },
          { "@type": "ListItem", position: 3, name: l.title, item: `${SITE.url}/curriculum/${s.id}/${l.id}` },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="bg-navy bg-graticule text-cloud">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:py-16">
          <nav aria-label="Breadcrumb" className="text-sm text-cloud/60">
            <Link href="/curriculum" className="hover:text-cloud hover:underline">
              Curriculum
            </Link>{" "}
            /{" "}
            <Link href={`/curriculum/${s.id}`} className="hover:text-cloud hover:underline">
              {s.title}
            </Link>{" "}
            / <span className="text-cloud/90">Lesson {l.order}</span>
          </nav>
          <h1 className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl">{l.title}</h1>
          <p className="mt-4 max-w-2xl text-lg text-cloud/75">{l.summary}</p>
          <p className="mt-4 inline-flex items-center gap-1.5 text-sm text-cloud/60">
            <Clock aria-hidden="true" className="h-4 w-4" /> About {l.estimatedMinutes} minutes · {lessonQuestions(l).length} questions
          </p>
          <div className="mt-8">
            <Button href={`/learn/${s.id}/${l.id}`} size="lg">
              Start this lesson <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </Button>
            {i > 0 && <p className="mt-3 text-sm text-cloud/60">Lessons unlock in order. If you haven&apos;t finished lesson {i}, the app will take you there first.</p>}
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-4xl gap-8 px-4 py-14 sm:px-6">
        <section aria-labelledby="objective-title" className="rounded-card border border-line bg-white p-6 shadow-card">
          <h2 id="objective-title" className="flex items-center gap-2 text-xl font-semibold text-navy">
            <Target aria-hidden="true" className="h-5 w-5 text-sky-ink" /> Objective
          </h2>
          <p className="mt-2 text-lg leading-relaxed text-ink-soft">{l.objective}</p>
        </section>

        {l.concepts.length > 0 && (
          <section aria-labelledby="concepts-title">
            <h2 id="concepts-title" className="text-xl font-semibold text-navy">
              What you&apos;ll learn
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {l.concepts.map((c) => (
                <li key={c.id} className="rounded-card border border-line bg-white p-4">
                  <p className="font-display text-lg font-semibold text-navy">{c.label}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">{c.description}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {firstConcept && (
          <section aria-labelledby="sample-title" className="rounded-card border border-line bg-white p-6 shadow-card">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">From the lesson</p>
            <h2 id="sample-title" className="mt-1 text-xl font-semibold text-navy">
              {firstConcept.title}
            </h2>
            <div className="mt-3 grid gap-3 leading-relaxed text-ink-soft">
              {firstConcept.body.map((p, k) => (
                <RichText key={k} text={p} />
              ))}
            </div>
          </section>
        )}

        <div className="grid gap-6 sm:grid-cols-2">
          <section aria-labelledby="formats-title" className="rounded-card border border-line bg-white p-5">
            <h2 id="formats-title" className="flex items-center gap-2 font-display text-lg font-semibold text-navy">
              <ListChecks aria-hidden="true" className="h-5 w-5 text-sky-ink" /> Question types
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {formats.map((f) => (
                <li key={f} className="rounded-full bg-mist px-3 py-1 text-sm text-navy">
                  {f}
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="lrefs-title" className="rounded-card border border-line bg-white p-5">
            <h2 id="lrefs-title" className="flex items-center gap-2 font-display text-lg font-semibold text-navy">
              <BookMarked aria-hidden="true" className="h-5 w-5 text-sky-ink" /> Further reading
            </h2>
            <ul className="mt-3 grid gap-2 text-sm">
              {l.references.map((r, k) => (
                <li key={k}>
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="font-medium text-sky-ink hover:underline">
                    {r.title}
                  </a>
                  <span className="block text-xs text-ink-muted">{[r.docId, r.section].filter(Boolean).join(", ")}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <nav aria-label="Lesson navigation" className="flex flex-col justify-between gap-3 border-t border-line pt-6 sm:flex-row">
          {prev ? (
            <Link href={`/curriculum/${s.id}/${prev.id}`} className="inline-flex items-center gap-2 font-display font-semibold text-sky-ink hover:underline">
              <ArrowLeft aria-hidden="true" className="h-4 w-4" /> {prev.title}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={`/curriculum/${s.id}/${next.id}`} className="inline-flex items-center gap-2 font-display font-semibold text-sky-ink hover:underline">
              {next.title} <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          )}
        </nav>
      </div>
    </>
  );
}
