import Link from "next/link";
import { Prose } from "@/components/marketing/Prose";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Terms of use",
  description: "The terms for using Contrail, a free educational aviation learning website.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <Prose eyebrow="About" title="Terms of use" updated="October 2026">
      <p>By using Contrail you agree to these terms. If you do not agree, please don&apos;t use the site.</p>
      <h2>Educational use only</h2>
      <p>
        Contrail provides general aviation knowledge for learning. It is not flight training, it is not approved by the FAA, and it does not replace instruction from a
        certificated flight instructor, the official FAA publications, or the documents for a specific aircraft. Read the full{" "}
        <Link href="/disclaimer" className="font-semibold text-sky-ink underline">
          educational disclaimer
        </Link>
        .
      </p>
      <h2>No warranty</h2>
      <p>
        We work hard to keep the content accurate, but it is provided as is, without warranties of any kind. Regulations, procedures and charts change, so always check
        current official sources.
      </p>
      <h2>Your progress data</h2>
      <p>Progress is stored in your browser. We can&apos;t recover it if your browser data is cleared, so download a copy from Settings if it matters to you.</p>
      <h2>Acceptable use</h2>
      <p>Please don&apos;t attempt to disrupt the site, scrape it at a scale that affects other learners, or present its practice questions as official test material.</p>
      <h2>Content</h2>
      <p>
        Lessons, diagrams and practice questions are original work created for Contrail. FAA publications referenced in lessons belong to their publishers and are linked for
        further reading.
      </p>
    </Prose>
  );
}
