import Link from "next/link";
import { ArrowRight, Clock, Compass, Plane } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { getSubjects } from "@/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Curriculum: Flight Fundamentals and Navigation",
  description:
    "Browse Contrail's free aviation courses: Flight Fundamentals (how airplanes fly, controls and instruments) and Navigation and Flight Planning (charts, headings, wind, time and fuel).",
  path: "/curriculum",
});

export default function CurriculumPage() {
  const subjects = getSubjects();
  return (
    <>
      <section className="bg-navy bg-graticule text-cloud">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-sky">Curriculum</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight sm:text-5xl">Two courses, {subjects.reduce((n, s) => n + s.lessons.length, 0)} lessons, one route.</h1>
          <p className="mt-4 max-w-2xl text-lg text-cloud/75">
            Start with how airplanes fly, then learn how pilots find their way. Each lesson has a clear objective, worked examples and questions, with references to FAA
            handbooks for further reading.
          </p>
        </div>
      </section>
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 lg:py-20">
        {subjects.map((s) => {
          const Icon = s.icon === "compass" ? Compass : Plane;
          return (
            <section key={s.id} aria-labelledby={`c-${s.id}`}>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="grid h-12 w-12 place-items-center rounded-control bg-navy text-sky">
                    <Icon aria-hidden="true" className="h-6 w-6" />
                  </span>
                  <div>
                    <h2 id={`c-${s.id}`} className="text-3xl font-semibold text-navy">
                      <Link href={`/curriculum/${s.id}`} className="hover:underline">
                        {s.title}
                      </Link>
                    </h2>
                    <p className="text-ink-soft">{s.tagline}</p>
                  </div>
                </div>
                <Button href={`/curriculum/${s.id}`} variant="secondary">
                  Course overview <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Button>
              </div>
              <ol className="mt-6 grid gap-3 md:grid-cols-2">
                {s.lessons.map((l) => (
                  <li key={l.id}>
                    <Link href={`/curriculum/${s.id}/${l.id}`} className="flex h-full gap-4 rounded-card border border-line bg-white p-5 shadow-card transition-shadow hover:shadow-lift">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mist font-mono font-bold text-navy">{l.order}</span>
                      <span>
                        <span className="block font-display text-lg font-semibold text-navy">{l.title}</span>
                        <span className="mt-1 block text-sm leading-relaxed text-ink-soft">{l.summary}</span>
                        <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-ink-muted">
                          <Clock aria-hidden="true" className="h-3.5 w-3.5" /> About {l.estimatedMinutes} minutes
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          );
        })}
      </div>
    </>
  );
}
