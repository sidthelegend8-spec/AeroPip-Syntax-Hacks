import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { getSubjects } from "@/content";
import { LABS } from "@/components/lab/labs";
import { FeedbackTrigger } from "@/components/reports/ReportButtons";
import { LEGAL } from "@/lib/legal";

export function SiteFooter() {
  const subjects = getSubjects();
  return (
    <footer className="bg-navy bg-graticule text-cloud">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-cloud/70">
            A free, interactive introduction to aviation knowledge for students and future pilots.
          </p>
        </div>
        <nav aria-label="Curriculum">
          <h2 className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-sky">Curriculum</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            <li>
              <Link href="/curriculum" className="text-cloud/80 hover:text-cloud hover:underline">
                All courses
              </Link>
            </li>
            {subjects.map((s) => (
              <li key={s.id}>
                <Link href={`/curriculum/${s.id}`} className="text-cloud/80 hover:text-cloud hover:underline">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Interactive labs">
          <h2 className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-sky">Labs</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            <li>
              <Link href="/lab" className="text-cloud/80 hover:text-cloud hover:underline">
                All labs
              </Link>
            </li>
            {LABS.map((lab) => (
              <li key={lab.slug}>
                <Link href={`/lab/${lab.slug}`} className="text-cloud/80 hover:text-cloud hover:underline">
                  {lab.title}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/learn" className="text-cloud/80 hover:text-cloud hover:underline">
                Start learning
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-label="Legal">
          <h2 className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-sky">About</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            <li>
              <Link href="/disclaimer" className="text-cloud/80 hover:text-cloud hover:underline">
                Educational disclaimer
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="text-cloud/80 hover:text-cloud hover:underline">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="text-cloud/80 hover:text-cloud hover:underline">
                Terms of Use
              </Link>
            </li>
            <li>
              <FeedbackTrigger className="text-cloud/80 hover:text-cloud hover:underline">Send feedback</FeedbackTrigger>
            </li>
            {LEGAL.email && (
              <li>
                <a href={`mailto:${LEGAL.email}`} className="text-cloud/80 [overflow-wrap:anywhere] hover:text-cloud hover:underline">
                  Contact: {LEGAL.email}
                </a>
              </li>
            )}
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto grid max-w-6xl gap-3 px-4 py-6 text-xs leading-relaxed text-cloud/60 sm:px-6">
          <p>
            <Link href="/privacy" className="font-semibold text-cloud/80 underline underline-offset-2 hover:text-cloud">
              Privacy Policy updated {LEGAL.updated}
            </Link>
            : you can now sign in with Google to save your progress. We count page views, and we keep the reports and feedback people send us. No ads.
          </p>
          <p>
            PilotPip is an independent educational project. It is not affiliated with, endorsed by or approved by the FAA. Practice questions are original and are not FAA
            knowledge test questions. Lessons and tools are for learning only: never use them for real flight planning or navigation, and learn to fly with a certificated
            flight instructor.
          </p>
        </div>
      </div>
    </footer>
  );
}
