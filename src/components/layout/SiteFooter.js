import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { getSubjects } from "@/content";
import { LABS } from "@/components/lab/labs";
import { FeedbackTrigger } from "@/components/reports/ReportButtons";
import { LEGAL } from "@/lib/legal";

export function SiteFooter() {
  const subjects = getSubjects();
  return (
    <footer className="bg-card text-ink">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            A free, interactive introduction to aviation knowledge for students and future pilots.
          </p>
        </div>
        <nav aria-label="Curriculum">
          <h2 className="font-display text-sm font-medium text-link">Curriculum</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            <li>
              <Link href="/curriculum" className="text-soft hover:text-ink hover:underline">
                All courses
              </Link>
            </li>
            {subjects.map((s) => (
              <li key={s.id}>
                <Link href={`/curriculum/${s.id}`} className="text-soft hover:text-ink hover:underline">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Interactive labs">
          <h2 className="font-display text-sm font-medium text-link">Labs</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            <li>
              <Link href="/lab" className="text-soft hover:text-ink hover:underline">
                All labs
              </Link>
            </li>
            {LABS.map((lab) => (
              <li key={lab.slug}>
                <Link href={`/lab/${lab.slug}`} className="text-soft hover:text-ink hover:underline">
                  {lab.title}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/learn" className="text-soft hover:text-ink hover:underline">
                Start learning
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-label="Legal">
          <h2 className="font-display text-sm font-medium text-link">About</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            <li>
              <Link href="/disclaimer" className="text-soft hover:text-ink hover:underline">
                Educational disclaimer
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="text-soft hover:text-ink hover:underline">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="text-soft hover:text-ink hover:underline">
                Terms of Use
              </Link>
            </li>
            <li>
              <FeedbackTrigger className="text-soft hover:text-ink hover:underline">Send feedback</FeedbackTrigger>
            </li>
            {LEGAL.email && (
              <li>
                <a href={`mailto:${LEGAL.email}`} className="text-soft [overflow-wrap:anywhere] hover:text-ink hover:underline">
                  Contact: {LEGAL.email}
                </a>
              </li>
            )}
          </ul>
        </nav>
      </div>
      <div className="border-t border-hair">
        <div className="mx-auto grid max-w-6xl gap-3 px-4 py-6 text-xs leading-relaxed text-muted sm:px-6">
          <p>
            <Link href="/privacy" className="font-semibold text-soft underline underline-offset-2 hover:text-ink">
              Privacy Policy updated {LEGAL.updated}
            </Link>
            : Flare, our new study helper, works on your device, so your questions are not sent to us. You can sign in with Google to save your progress. We count page views, and we keep
            the reports and feedback people send us. No ads.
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
