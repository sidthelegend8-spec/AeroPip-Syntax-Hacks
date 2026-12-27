import Link from "next/link";
import { ContactEmail, LegalDocument } from "@/components/marketing/LegalDocument";
import { LEGAL } from "@/lib/legal";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Terms of Use",
  description: "The terms for using PilotPip, a free, independent aviation study aid. Not FAA-approved training and not for real flight decisions.",
  path: "/terms",
});

const SECTIONS = [
  {
    id: "agreement",
    title: "Agreement",
    body: (
      <p>
        These Terms of Use (&quot;Terms&quot;) are an agreement between you and {LEGAL.owner} (&quot;we&quot;, &quot;us&quot;, &quot;our&quot;) for use of PilotPip (the
        &quot;Service&quot;). By using the Service, you agree to these Terms and to our <Link href="/privacy">Privacy Policy</Link>. If you do not agree, do not use the Service.
        If you are under 18, ask a parent or guardian to read these Terms with you.
      </p>
    ),
  },
  {
    id: "eligibility",
    title: "Who can use the Service",
    body: (
      <p>
        You must be at least 13 years old to use the Service. Do not use the Service if you are under 13. If you are 13 to 17 years old, you may use the Service only with the
        permission of a parent or guardian.
      </p>
    ),
  },
  {
    id: "beta",
    title: "A free beta study aid",
    body: (
      <>
        <p>The Service is a free, experimental beta study aid for people who are learning about aviation. It is provided for general education only.</p>
        <p>The Service is in beta. That means:</p>
        <ul>
          <li>Features may change, break or be removed.</li>
          <li>Lessons and saved progress may be lost.</li>
          <li>The Service may be slow or unavailable at times.</li>
          <li>We may add, change or stop parts of the Service.</li>
          <li>We may end the beta at any time.</li>
        </ul>
        <p>
          We will try to give notice on the site before major changes. Keep your own notes if you need a record of your study. Do not rely on the Service as your only study
          record.
        </p>
      </>
    ),
  },
  {
    id: "not-faa",
    title: "Not FAA approved and not flight instruction",
    body: (
      <>
        <p>{LEGAL.independence}</p>
        <p>
          The Service is not a flight school, a complete ground school, or a replacement for a flight instructor. The FAA has not approved it, and it is not FAA-approved
          training. Its practice questions are original and are not FAA knowledge test questions.
        </p>
        <p>The Service cannot:</p>
        <ul>
          <li>Issue an instructor endorsement or sign-off for the FAA knowledge test.</li>
          <li>Issue a pilot certificate or any FAA certificate.</li>
          <li>Replace ground training or flight training from an authorized instructor.</li>
          <li>Act as an official source for regulations, charts, weather, NOTAMs or aircraft documents.</li>
        </ul>
        <p>
          Do not use the Service for navigation or for real flight decisions. Always use current FAA publications, your aircraft&apos;s approved documents, and a certificated
          flight instructor for real training and flight decisions. You are responsible for checking rules and procedures with official sources before you act. See the{" "}
          <Link href="/disclaimer">educational disclaimer</Link> for details.
        </p>
      </>
    ),
  },
  {
    id: "no-guarantee",
    title: "No guarantee of results",
    body: (
      <p>
        We do not promise that you will pass the FAA knowledge test, a checkride, or any course. We do not promise that the lessons are complete, current or free from errors.
        Your results depend on your study, your training and other factors.
      </p>
    ),
  },
  {
    id: "flare",
    title: "Flare, the study helper",
    body: (
      <>
        <p>
          Flare is software that helps you study. It is not a person, a flight instructor, an examiner, air traffic control or a source of official information, and nothing it says
          is flight instruction or a sign-off.
        </p>
        <ul>
          <li>
            <strong>Answers about flying</strong> are copied from our lessons and name the lesson they come from. They have the same limits as the lessons: they are simplified, they
            can contain errors or be out of date, and Flare can pick a passage that does not fit your question.
          </li>
          <li>
            <strong>Answers about your progress</strong> are counted from the answers saved for you. They are not a prediction of any test or checkride.
          </li>
          <li>
            <strong>Written study help</strong> comes from a small open AI model, if you download it. AI makes mistakes and can state them with confidence. Do not rely on it for
            anything important, such as health, legal or money questions.
          </li>
        </ul>
        <p>
          Never use Flare for a real flight, in an airplane, or in an emergency. Leave private information out of your questions, above all on a shared computer. The model is made by
          Hugging Face and offered under the{" "}
          <a href="https://www.apache.org/licenses/LICENSE-2.0" rel="noreferrer">
            Apache License 2.0
          </a>
          . Downloading it uses your internet connection and storage. Your provider may charge you for data. We may change or remove Flare at any time.
        </p>
      </>
    ),
  },
  {
    id: "progress",
    title: "Your progress",
    body: (
      <p>
        You do not need an account to use the Service. Without one, your progress is saved only in your browser. You can choose to sign in with Google, if you are 13 or older, to
        save it to an account and use it on any device. The <Link href="/privacy">Privacy Policy</Link> explains what is stored. Use only your own Google account, and sign out on
        shared computers. You can delete your account at any time in <Link href="/settings">Settings</Link>. We cannot recover progress that is lost or deleted. If your progress matters to you, download a copy from the{" "}
        <Link href="/settings">Settings</Link> page.
      </p>
    ),
  },
  {
    id: "free",
    title: "Free during beta",
    body: (
      <>
        <p>The Service is free during the beta. We do not charge for lessons. We do not show ads. We do not sell personal data.</p>
        <p>If we add optional paid features later, we will announce them clearly. The current free lessons will stay free.</p>
      </>
    ),
  },
  {
    id: "acceptable-use",
    title: "Acceptable use",
    body: (
      <>
        <p>You agree to use the Service in a lawful and respectful way. You agree not to:</p>
        <ul>
          <li>
            Copy, scrape, republish, sell or redistribute the lessons, questions, diagrams, visual labs, logo or learning companion. You may share links and short quotes with
            credit and a link to the Service.
          </li>
          <li>Copy the content into another product, course or app.</li>
          <li>Attack, overload, probe or bypass the Service&apos;s security or access controls.</li>
          <li>Use bots, scrapers or automated tools to collect content.</li>
          <li>Upload malware or harmful code.</li>
          <li>Impersonate another person, business or organization.</li>
          <li>Use our contact email to send spam, harassment or unlawful content.</li>
          <li>Break any law or violate the rights of others.</li>
        </ul>
        <p>
          You may use the Service in a classroom or with a flight instructor by sharing links. Do not present the Service as your own product or as an official FAA or flight
          school resource, and do not present its practice questions as official test material.
        </p>
      </>
    ),
  },
  {
    id: "ownership",
    title: "Content, ownership and feedback",
    body: (
      <>
        <p>
          We own or have permission to use the content and design of the Service. This includes the lessons, practice questions, explanations, diagrams, visual labs, logo and
          learning companion. FAA publications referred to in lessons belong to their publishers and are linked for further reading. We give you a limited, personal,
          non-transferable, revocable license to use the Service for your own learning or teaching, under these Terms.
        </p>
        <p>
          If you send us feedback, ideas or suggestions, you give us permission to use them to improve the Service without payment or credit to you. Do not send confidential
          information or private information about other people.
        </p>
      </>
    ),
  },
  {
    id: "accuracy",
    title: "Accuracy and third-party sources",
    body: (
      <>
        <p>
          The lessons refer to FAA handbooks, regulations, the AIM and the Airman Certification Standards. Aviation rules, charts, test procedures and handbooks change. Lessons
          are simplified for beginners. They can contain errors or be out of date.
        </p>
        <p>
          If you find an error, use the report button in the lesson, or contact <ContactEmail />. Always check current official FAA sources and ask a certificated flight instructor before relying on any
          information for real training or flight.
        </p>
        <p>The Service links to third-party sites such as the FAA. We do not control those sites. We are not responsible for their content, availability or privacy practices.</p>
      </>
    ),
  },
  {
    id: "disclaimers",
    title: "Disclaimers",
    body: (
      <>
        <p>
          To the fullest extent allowed by law, the Service is provided &quot;as is&quot; and &quot;as available.&quot; We make no warranties of any kind, express or implied.
          This includes warranties of accuracy, completeness, merchantability, fitness for a particular purpose, and uninterrupted or secure access. You use the Service at your
          own risk.
        </p>
        <p>Some places do not allow certain warranties to be excluded. In those places, some parts of this section may not apply to you.</p>
      </>
    ),
  },
  {
    id: "liability",
    title: "Limitation of liability",
    body: (
      <>
        <p>
          To the fullest extent allowed by law, we are not responsible for indirect, incidental, special, consequential or punitive damages. We are not responsible for lost
          profits, lost progress, lost data, test or checkride results, flight decisions, or harm that comes from using or not using the Service.
        </p>
        <p>
          Our total responsibility for all claims about the Service is limited to the greater of zero US dollars or the amount you paid us for the Service in the 12 months before
          the claim. During the beta, that amount is zero US dollars. This section does not limit liability that cannot be limited by law.
        </p>
      </>
    ),
  },
  {
    id: "ending-use",
    title: "Ending use",
    body: (
      <p>
        You may stop using the Service at any time, and you can remove your progress as described in the <Link href="/privacy">Privacy Policy</Link>. We may limit or end access
        to the Service if you break these Terms, if we need to protect the Service or its users, or if we end the beta. Sections that should continue after the Service ends, such
        as ownership, disclaimers, liability and governing law, will continue to apply.
      </p>
    ),
  },
  {
    id: "governing-law",
    title: "Governing law and disputes",
    body: (
      <p>
        These Terms are governed by the laws of the State of {LEGAL.state}, United States, without regard to conflict-of-law rules. You and we agree to use the state or federal
        courts located in {LEGAL.state} for disputes about the Service, unless the law where you live gives you a different right. Nothing in these Terms prevents you from
        contacting a consumer protection authority.
      </p>
    ),
  },
  {
    id: "general",
    title: "General",
    body: (
      <p>
        If a part of these Terms is not enforceable, the rest still applies. If we do not enforce a part, that does not mean we give up the right to enforce it later. These Terms
        and the Privacy Policy are the entire agreement between you and us about the Service. You may not transfer your rights under these Terms. We may transfer these Terms if
        the Service moves to a new owner.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to these Terms",
    body: (
      <p>
        We may update these Terms. We will change the date at the top of this page. If a change is important, we will post a notice on the Service before it takes effect.
        Continued use after a change means you accept the new Terms.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: (
      <p>
        Questions about these Terms? Email <ContactEmail />.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms of Use"
      intro={
        <p>
          Please read these Terms before using PilotPip. They explain what the Service is, what it is not, and the rules for using it.{" "}
          <strong>PilotPip is for learning only. Never use it for real flight planning, navigation or flight decisions.</strong>
        </p>
      }
      sections={SECTIONS}
      related={[
        { href: "/privacy", label: "Privacy Policy" },
        { href: "/disclaimer", label: "Educational disclaimer" },
      ]}
    />
  );
}
