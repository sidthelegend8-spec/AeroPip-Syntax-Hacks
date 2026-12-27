import Link from "next/link";
import { ContactEmail } from "@/components/marketing/LegalDocument";
import { Prose } from "@/components/marketing/Prose";
import { LEGAL } from "@/lib/legal";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Educational disclaimer",
  description:
    "PilotPip is an independent learning resource. It is not FAA-approved training, its questions are not FAA test questions, and its tools are not for real navigation.",
  path: "/disclaimer",
});

export default function DisclaimerPage() {
  return (
    <Prose eyebrow="About" title="Educational disclaimer" updated={LEGAL.updated}>
      <p>
        <strong>PilotPip is an independent educational project.</strong> It is not affiliated with, endorsed by or approved by the Federal Aviation Administration (FAA) or any
        other aviation authority.
      </p>
      <h2>Lessons</h2>
      <p>
        Lessons are original explanations written for beginners and high school students. Some topics are deliberately simplified and are marked as such. They are organized
        with the FAA Private Pilot Airplane Airman Certification Standards in mind, but they are not a complete course of study and do not satisfy any training requirement.
      </p>
      <h2>Practice questions and scores</h2>
      <p>
        Every practice question is original and labeled as practice material. None are taken from FAA knowledge tests or commercial question banks. A practice score shows how
        you did on these questions only. It does not measure official exam readiness and does not guarantee any result on an FAA knowledge test.
      </p>
      <h2>Interactive labs</h2>
      <p>The labs are simplified learning models, not flight simulators or operational tools.</p>
      <ul>
        <li>The four forces explorer is a conceptual model of how the forces balance.</li>
        <li>The route planner uses a fictional training area with example winds and a constant magnetic variation.</li>
        <li>The airspace explorer is a simplified side view, not an aeronautical chart.</li>
        <li>The METAR decoder uses example weather reports, not live weather.</li>
        <li>The load and balance lab uses a made-up example airplane. Never use its numbers for a real flight; use your airplane&apos;s POH.</li>
        <li>The radio practice lab uses made-up airports, frequencies and airplanes. Never send its calls on a real radio.</li>
      </ul>
      <p>None of them may be used for real flight planning, navigation or any decision about an actual flight.</p>
      <h2>Flare, the study helper</h2>
      <p>
        Flare is software, not a flight instructor, an examiner or air traffic control. Its answers about flying are copied from our lessons and share their limits. Its written study
        tips come from a small AI model and can be wrong. Never use it for a real flight or in an emergency.
      </p>
      <h2>Learning to fly</h2>
      <p>
        To become a pilot, train with a certificated flight instructor, study the current FAA handbooks and regulations, and use current charts and official weather briefings
        for every flight.
      </p>
      <h2>Found a mistake?</h2>
      <p>
        Lessons can contain errors or go out of date. If you spot one, use the report button on the page, or contact <ContactEmail />. See also the <Link href="/terms">Terms of Use</Link> and the{" "}
        <Link href="/privacy">Privacy Policy</Link>.
      </p>
    </Prose>
  );
}
