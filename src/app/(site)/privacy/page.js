import Link from "next/link";
import { ContactEmail, LegalDocument } from "@/components/marketing/LegalDocument";
import { LEGAL } from "@/lib/legal";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How PilotPip handles information: no accounts, progress saved only in your browser, no cookies, analytics, tracking or advertising.",
  path: "/privacy",
});

const SECTIONS = [
  {
    id: "short-version",
    title: "Short version",
    body: (
      <ul>
        <li>You do not need an account, and there is no sign-in.</li>
        <li>Your progress is saved only in your browser. We never receive it.</li>
        <li>We do not sell your data. We do not run ads. We do not use analytics or tracking tools.</li>
        <li>You can delete your progress at any time on the Settings page.</li>
        <li>The Service is for people aged 13 and older.</li>
        <li>The Service is not affiliated with, endorsed by, or approved by the FAA.</li>
      </ul>
    ),
  },
  {
    id: "age",
    title: "Age 13 and older",
    body: (
      <>
        <p>
          The Service is for people aged 13 and older. We do not direct it to children under 13, and we do not knowingly collect personal data from children under 13. If you are
          under 13, do not use the Service.
        </p>
        <p>
          The Service never asks for your name, email address or other contact details. If you believe a child under 13 has sent us personal data, for example by email,
          contact <ContactEmail /> and we will delete it as soon as we can.
        </p>
      </>
    ),
  },
  {
    id: "what-we-collect",
    title: "What we collect",
    body: (
      <>
        <h3>3.1 Your learning progress stays in your browser</h3>
        <p>
          You use PilotPip without an account. Your lesson progress, answers, XP, streaks, achievements, daily goal, review list, reminder preferences, Pip&apos;s stage and any
          display name you choose are saved only in your browser on the device you use. Your device&apos;s time zone is saved with them so that streaks and daily goals follow
          your local calendar days.
        </p>
        <p>This progress is not sent to us, and we do not keep a copy. Because it is only on your device:</p>
        <ul>
          <li>It does not move to another device or browser.</li>
          <li>It can be lost if you clear your browser data, use private browsing, or change devices.</li>
          <li>We cannot recover it.</li>
        </ul>
        <p>
          You can download a copy at any time from the <Link href="/settings">Settings</Link> page.
        </p>

        <h3>3.2 Information collected automatically</h3>
        <p>
          We do not keep a database of learners. Our hosting provider, Vercel Inc., receives standard technical information when your browser asks for a page: your IP address,
          browser and device type, the pages requested, and the time of each request. These request logs are used only to deliver the Service, keep it secure and reliable, and
          fix errors. Vercel handles them under its own{" "}
          <a href="https://vercel.com/legal/privacy-policy" rel="noreferrer">
            privacy policy
          </a>
          .
        </p>
        <p>We do not use third-party analytics, tracking pixels, advertising tools or social media plugins.</p>

        <h3>3.3 Cookies and browser storage</h3>
        <p>
          PilotPip does not set cookies. It uses storage in your browser, such as local storage, only to save your progress and settings on your device. We do not use
          advertising cookies, and we do not allow third parties to track you on the Service.
        </p>

        <h3>3.4 Messages you send us</h3>
        <p>
          If you email us, for example to report an error, ask a question or make a privacy request, we receive your email address and whatever you include in your message. Do
          not send sensitive personal data. We use messages only to reply to you and to improve the Service.
        </p>

        <h3>3.5 Microphone, in the Radio practice lab</h3>
        <p>
          The Radio practice lab has an optional button that records you saying a radio call, so you can hear yourself. Your browser asks for permission the first time you press
          it, and the microphone is off again as soon as the recording ends. The recording stays in the open page on your device. It is never sent to us or anyone else, and it is
          never saved: it is gone when you record again, go to another call or leave the page. Everything else in the lab works without a microphone.
        </p>
      </>
    ),
  },
  {
    id: "how-we-use",
    title: "How we use information",
    body: (
      <>
        <p>We use the limited information described above to:</p>
        <ul>
          <li>Provide the lessons and show your progress in your browser.</li>
          <li>Keep the Service secure, prevent abuse and fix errors.</li>
          <li>Reply to questions, feedback, error reports and privacy requests.</li>
          <li>Meet legal requirements.</li>
        </ul>
        <p>We do not sell personal data. We do not use it for ads. We do not share it with flight schools or instructors.</p>
      </>
    ),
  },
  {
    id: "sharing",
    title: "When we share information",
    body: (
      <>
        <p>We share information only in these cases:</p>
        <ul>
          <li>
            With service providers that run the Service for us, such as our hosting provider (Vercel) and our email provider. They may use it only to provide those services.
          </li>
          <li>When the law requires it, or when we need to protect the rights, safety or security of users or the public.</li>
          <li>
            If the project is transferred to a new owner, information may be transferred as part of that change. We will post a notice before a transfer that changes this
            policy.
          </li>
        </ul>
        <p>We do not sell personal data.</p>
      </>
    ),
  },
  {
    id: "retention",
    title: "How long we keep information",
    body: (
      <ul>
        <li>
          <strong>Your progress</strong> stays in your browser until you reset it or clear your browser data. We do not keep a copy.
        </li>
        <li>
          <strong>Request logs</strong> are kept by Vercel for a limited time under its own retention rules.
        </li>
        <li>
          <strong>Emails</strong> are kept only as long as we need them to reply and follow up. We delete them sooner if you ask.
        </li>
      </ul>
    ),
  },
  {
    id: "delete",
    title: "How to delete your data",
    body: (
      <>
        <p>You can delete your data at any time.</p>
        <ul>
          <li>
            <strong>Your progress:</strong> on the <Link href="/settings">Settings</Link> page, choose &quot;Reset all progress&quot;. You can also clear this site&apos;s data in
            your browser settings. We cannot delete your progress for you because we do not have it. Download a copy first if you want to keep it.
          </li>
          <li>
            <strong>Emails you sent us:</strong> email <ContactEmail /> with the subject &quot;Delete my data&quot;.
          </li>
          <li>
            <strong>A child under 13:</strong> a parent or guardian can email <ContactEmail /> with the subject &quot;Delete child data&quot;.
          </li>
        </ul>
        <p>Resetting your progress cannot be undone.</p>
      </>
    ),
  },
  {
    id: "rights",
    title: "Your rights",
    body: (
      <>
        <p>Depending on where you live, you may have the right to:</p>
        <ul>
          <li>Ask what personal data we hold about you.</li>
          <li>Ask us to correct it.</li>
          <li>Ask us to delete it.</li>
          <li>Ask for a copy of it.</li>
          <li>Object to or limit some uses.</li>
          <li>Complain to your local privacy authority.</li>
        </ul>
        <p>
          To use these rights, email <ContactEmail />. We do not charge a fee for these requests, and we do not treat you differently for making one. If you live in California,
          we do not sell your personal information or share it for cross-context behavioral advertising.
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "Security",
    body: (
      <p>
        The Service is served only over encrypted HTTPS connections. Because your progress is saved on your device, anyone who uses the same browser profile can see it. No method
        of storing or sending data is fully secure, and the beta is provided as is. If you have a security concern, contact <ContactEmail />.
      </p>
    ),
  },
  {
    id: "international",
    title: "International users",
    body: (
      <p>
        The Service is run from {LEGAL.state}, United States. Our hosting provider serves pages from a global network, so your requests may be processed outside your country. By
        using the Service, you understand this.
      </p>
    ),
  },
  {
    id: "links",
    title: "Third-party links",
    body: <p>The Service links to FAA pages and other sites. We are not responsible for their privacy practices. Read their policies.</p>,
  },
  {
    id: "faa",
    title: "No FAA affiliation",
    body: (
      <p>
        The Service is an independent study aid. It is not affiliated with, endorsed by, or approved by the Federal Aviation Administration (FAA). It is not a flight school or a
        complete ground school, and it cannot issue an instructor endorsement. See the <Link href="/disclaimer">educational disclaimer</Link> for details.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        We may update this policy. We will change the date at the top of this page. If a change is important, we will post a notice on the Service before it takes effect. If we
        ever add accounts, sign-in or email features, we will update this policy first, and those features will be optional. Continued use after a change means you accept the
        updated policy.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: (
      <p>
        Questions or requests? Email <ContactEmail />.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="Privacy Policy"
      intro={
        <>
          <p>
            PilotPip (&quot;the Service&quot;, &quot;we&quot;, &quot;us&quot;, &quot;our&quot;) is a free, independent aviation study aid for beginners. {LEGAL.owner} runs it.
            This policy explains what information the Service handles, where it is kept, and what choices you have.
          </p>
          <p>
            <strong>Contact:</strong> <ContactEmail />
          </p>
        </>
      }
      sections={SECTIONS}
      related={[
        { href: "/terms", label: "Terms of Use" },
        { href: "/disclaimer", label: "Educational disclaimer" },
      ]}
    />
  );
}
