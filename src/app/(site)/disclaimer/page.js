import { Prose } from "@/components/marketing/Prose";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Educational disclaimer",
  description:
    "Contrail is an independent learning resource. It is not FAA-approved training, its questions are not FAA test questions, and its tools are not for real navigation.",
  path: "/disclaimer",
});

export default function DisclaimerPage() {
  return (
    <Prose eyebrow="About" title="Educational disclaimer" updated="October 2026">
      <p>
        <strong>Contrail is an independent educational project.</strong> It is not affiliated with, endorsed by or approved by the Federal Aviation Administration (FAA) or any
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
      <h2>Interactive tools</h2>
      <p>
        The four forces explorer is a simplified conceptual model, not a flight simulator. The route planner uses a fictional training area with example winds and a constant
        magnetic variation. Neither may be used for real flight planning, navigation or any decision about an actual flight.
      </p>
      <h2>Learning to fly</h2>
      <p>
        To become a pilot, train with a certificated flight instructor, study the current FAA handbooks and regulations, and use current charts and official weather briefings
        for every flight.
      </p>
    </Prose>
  );
}
