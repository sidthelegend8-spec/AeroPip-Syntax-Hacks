import Link from "next/link";
import { ArrowRight, BookOpenCheck, CircleCheck, Gauge, ListChecks, Plane, RotateCcw, Timer } from "lucide-react";
import { subjectIconFor } from "@/components/brand/SubjectIcon";
import { Diagram } from "@/components/diagrams";
import { HeroVisual } from "@/components/marketing/HeroVisual";
import { LessonPreview } from "@/components/marketing/LessonPreview";
import { MasteryChip } from "@/components/progress/MasteryChip";
import { Button } from "@/components/ui/Button";
import { getLesson, getSubjects } from "@/content";
import { SITE, pageMetadata } from "@/lib/seo";

const home = pageMetadata({
  title: "PilotPip: Learn aviation one short lesson at a time",
  description:
    "Free interactive ground school for beginners. Learn how airplanes fly and how pilots navigate with short lessons, instant feedback, practice questions and visible progress.",
  path: "/",
});
export const metadata = { ...home, title: { absolute: home.title } };

const STEPS = [
  { icon: BookOpenCheck, title: "Learn one idea", text: "Each lesson explains one concept at a time with diagrams and real examples." },
  { icon: CircleCheck, title: "Check it right away", text: "Questions follow every idea, with an explanation for every answer, right or wrong." },
  { icon: RotateCcw, title: "Fix what you missed", text: "Missed questions return in review until you get them right in a later session." },
  { icon: Timer, title: "Practice like a test", text: "Timed, mixed practice sets show which topics are solid and which need work." },
];

// One preview drawing per course on the landing page. A course without one shows text only.
const COURSE_PREVIEWS = {
  "flight-fundamentals": { name: "four-forces", props: { state: "level" }, alt: "Airplane with lift, weight, thrust and drag arrows." },
  navigation: { name: "route-map", props: { from: "FHV", to: "EGL" }, alt: "Map of the fictional training area with a planned route." },
  airspace: { name: "airspace-profile", props: {}, alt: "Side view of the airspace classes, from Class G near the ground up to Class A." },
  weather: { name: "cloud-types", props: {}, alt: "The cloud families drawn at their usual heights, from low stratus to high cirrus and a towering cumulonimbus." },
  performance: {
    name: "cg-envelope",
    props: { points: [{ label: "Loaded", cgIn: 41.2, weightLb: 2330 }] },
    alt: "The example trainer's CG envelope with one loading point inside the allowed range.",
  },
};

/** Course cards pair up in rows of wide and narrow, alternating sides; an odd last card spans the row. */
function courseCardLayout(index, count) {
  if (index === count - 1 && count % 2 === 1 && count > 1) return { span: "lg:col-span-12", wide: true };
  const row = Math.floor(index / 2);
  const firstInRow = index % 2 === 0;
  return { span: (row % 2 === 0) === firstInRow ? "lg:col-span-7" : "lg:col-span-5", wide: false };
}

export default function HomePage() {
  const subjects = getSubjects();
  const minutes = subjects.flatMap((s) => s.lessons.map((l) => l.estimatedMinutes));
  const averageMinutes = Math.round(minutes.reduce((a, b) => a + b, 0) / minutes.length);
  const preview = getLesson("flight-fundamentals", "how-airplanes-fly").steps.find((s) => s.question?.id === "haf-aoa-definition").question;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", name: SITE.name, url: SITE.url, description: SITE.description },
      { "@type": "EducationalOrganization", name: SITE.name, url: SITE.url },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-navy bg-graticule text-cloud">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 pb-20 pt-12 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pb-28 lg:pt-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/8 px-3 py-1.5 font-display text-xs font-semibold uppercase tracking-[0.16em] text-sky ring-1 ring-inset ring-white/10">
              <Plane aria-hidden="true" className="h-3.5 w-3.5" /> Free ground school for beginners
            </p>
            <h1 className="mt-6 max-w-xl text-[2.6rem] font-semibold leading-[1.04] tracking-tight sm:text-6xl">
              Learn to think like a pilot, one short lesson at a time.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-cloud/75">
              PilotPip teaches the knowledge behind flying with short interactive lessons, instant feedback and practice questions. It&apos;s a solid first step toward
              the FAA private pilot knowledge test.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button href="/learn" size="lg">
                Start learning <ArrowRight aria-hidden="true" className="h-5 w-5" />
              </Button>
              <Button href="/curriculum" size="lg" variant="ghost-light" className="ring-1 ring-inset ring-white/20">
                Explore the curriculum
              </Button>
            </div>
            <p className="mt-5 text-sm text-cloud/60">No account needed. Your progress is saved in your browser.</p>
          </div>
          <HeroVisual />
        </div>
      </section>

      {/* Lesson preview */}
      <section aria-labelledby="preview-title" className="bg-cloud">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:py-28">
          <div>
            <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-sky-ink">Try it now</p>
            <h2 id="preview-title" className="mt-3 text-4xl font-semibold leading-tight text-navy">
              Short steps. Real feedback.
            </h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-ink-soft">
              This is a real question from the first lesson. Pick an answer and check it. Every answer, right or wrong, comes with the reasoning behind it.
            </p>
            <ul className="mt-8 grid gap-4">
              {[
                ["Eight question types", "Multiple choice, matching, ordering, calculations, scenarios and diagram questions where you pick out a part of an airplane or instrument."],
                ["No penalties for mistakes", "Missed questions come back at the end of the lesson, then wait in your review list."],
                [`About ${averageMinutes} minutes each`, "Small enough for a bus ride, detailed enough to build on."],
              ].map(([t, d]) => (
                <li key={t} className="flex gap-3">
                  <CircleCheck aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                  <span>
                    <span className="block font-display text-lg font-semibold text-navy">{t}</span>
                    <span className="block text-ink-soft">{d}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <LessonPreview question={preview} lessonHref="/learn/flight-fundamentals/how-airplanes-fly" />
        </div>
      </section>

      {/* Subjects */}
      <section aria-labelledby="subjects-title" className="border-y border-line bg-white">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
          <div className="max-w-2xl">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-sky-ink">Courses open now</p>
            <h2 id="subjects-title" className="mt-3 text-4xl font-semibold leading-tight text-navy">
              From how a wing works to where you are allowed to fly.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-ink-soft">
              Every course is written for high school students and beginners, and organized with the FAA&apos;s private pilot knowledge areas in mind.
            </p>
          </div>
          <div className="mt-12 grid gap-6 lg:grid-cols-12">
            {subjects.map((s, i) => {
              const Icon = subjectIconFor(s.icon);
              const light = i % 2 === 0;
              const layout = courseCardLayout(i, subjects.length);
              const visual = COURSE_PREVIEWS[s.id];
              return (
                <article
                  key={s.id}
                  className={`flex flex-col overflow-hidden rounded-[1.75rem] border border-line ${layout.span} ${layout.wide ? "lg:grid lg:grid-cols-2" : ""} ${light ? "bg-cloud" : "bg-navy text-cloud"}`}
                >
                  {visual && (
                    <div className={`p-4 sm:p-6 ${light ? "" : "bg-white/4"} ${layout.wide ? "lg:self-center" : ""}`}>
                      <div className="overflow-hidden rounded-card bg-white p-2 ring-1 ring-line">
                        <Diagram name={visual.name} props={visual.props} alt={visual.alt} />
                      </div>
                    </div>
                  )}
                  <div className={`flex flex-1 flex-col p-6 pt-2 sm:p-8 sm:pt-2 ${layout.wide ? "lg:pt-8" : ""}`}>
                    <div className="flex items-center gap-3">
                      <span className={`grid h-11 w-11 place-items-center rounded-control ${light ? "bg-navy text-sky" : "bg-sky text-navy"}`}>
                        <Icon aria-hidden="true" className="h-5 w-5" />
                      </span>
                      <p className={`font-display text-sm font-semibold uppercase tracking-[0.14em] ${light ? "text-ink-muted" : "text-cloud/60"}`}>{s.lessons.length} lessons</p>
                    </div>
                    <h3 className="mt-4 text-2xl font-semibold">{s.title}</h3>
                    <p className={`mt-2 leading-relaxed ${light ? "text-ink-soft" : "text-cloud/75"}`}>{s.description}</p>
                    <ul className="mt-5 grid gap-2">
                      {s.outcomes.map((o) => (
                        <li key={o} className={`flex gap-2.5 text-[0.95rem] ${light ? "text-navy" : "text-cloud/90"}`}>
                          <CircleCheck aria-hidden="true" className={`mt-0.5 h-4 w-4 shrink-0 ${light ? "text-success" : "text-sky"}`} />
                          {o}
                        </li>
                      ))}
                    </ul>
                    <Link href={`/curriculum/${s.id}`} className={`mt-auto inline-flex items-center gap-1.5 pt-8 font-display font-semibold ${light ? "text-sky-ink" : "text-sky"} hover:underline`}>
                      See all {s.shortTitle.toLowerCase()} lessons <ArrowRight aria-hidden="true" className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features bento */}
      <section aria-labelledby="features-title" className="bg-cloud">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
          <h2 id="features-title" className="max-w-2xl text-4xl font-semibold leading-tight text-navy">
            Built for daily practice, not cramming.
          </h2>
          <div className="mt-12 grid gap-5 md:grid-cols-6">
            <Link href="/lab" className="group rounded-[1.75rem] border border-line bg-white p-6 shadow-card transition-shadow hover:shadow-lift md:col-span-4 md:row-span-2">
              <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-sky-ink">Interactive practice</p>
              <h3 className="mt-2 text-2xl font-semibold text-navy">See the physics move.</h3>
              <p className="mt-2 max-w-md text-ink-soft">
                Change power and angle of attack and watch the four forces respond. Plan a route, fly through each class of airspace, decode a weather report, load an
                example airplane within its limits and practice talking to the tower.
              </p>
              <div className="mt-6 overflow-hidden rounded-card bg-cloud p-2 ring-1 ring-line">
                <Diagram name="instrument-panel" props={{ knots: 105, pitch: 3, bank: 20, feet: 4500, turnRate: 1, heading: 135, fpm: 300 }} alt="The six basic flight instruments during a climbing right turn." />
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 font-display font-semibold text-sky-ink group-hover:underline">
                Explore all six labs <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </span>
            </Link>
            <div className="rounded-[1.75rem] bg-navy p-6 text-cloud md:col-span-2">
              <Gauge aria-hidden="true" className="h-7 w-7 text-sky" />
              <h3 className="mt-4 text-xl font-semibold">Mastery you can see</h3>
              <p className="mt-2 text-sm leading-relaxed text-cloud/75">Mastery is based on your recent answers, not just finishing lessons. The rules are on your progress page.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <MasteryChip level="learning" />
                <MasteryChip level="practicing" />
                <MasteryChip level="mastered" />
              </div>
            </div>
            <div className="rounded-[1.75rem] border border-line bg-white p-6 shadow-card md:col-span-2">
              <ListChecks aria-hidden="true" className="h-7 w-7 text-success" />
              <h3 className="mt-4 text-xl font-semibold text-navy">Streaks and daily goals</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Choose a goal from 10 to 50 XP a day. Replays earn less, so XP reflects real learning rather than repeat clicks.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Process */}
      <section id="how-it-works" aria-labelledby="process-title" className="scroll-mt-20 bg-navy bg-graticule text-cloud">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-sky">How it works</p>
          <h2 id="process-title" className="mt-3 max-w-2xl text-4xl font-semibold leading-tight">
            From your first lesson to exam-style practice.
          </h2>
          <ol className="relative mt-14 grid gap-10 md:grid-cols-4 md:gap-6">
            <span aria-hidden="true" className="absolute left-5 top-5 hidden h-0.5 w-[calc(100%-2.5rem)] border-t-2 border-dashed border-sky/40 md:block" />
            <span aria-hidden="true" className="absolute bottom-5 left-5 top-5 w-0.5 border-l-2 border-dashed border-sky/40 md:hidden" />
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative flex gap-5 md:flex-col md:gap-0">
                <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-navy ring-2 ring-sky">
                  <Icon aria-hidden="true" className="h-5 w-5 text-sky" />
                </span>
                <div className="md:mt-6">
                  <p className="font-mono text-xs font-bold text-amber">STEP {i + 1}</p>
                  <h3 className="mt-1 text-xl font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-cloud/70">{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-16 flex flex-col items-start gap-6 rounded-[1.75rem] bg-white/5 p-6 ring-1 ring-inset ring-white/10 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <h3 className="text-2xl font-semibold">Ready for your first lesson?</h3>
              <p className="mt-1 text-cloud/70">How Airplanes Fly takes about six minutes.</p>
            </div>
            <Button href="/learn" size="lg">
              Start learning <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
