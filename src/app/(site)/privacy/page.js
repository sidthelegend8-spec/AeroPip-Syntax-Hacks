import { Prose } from "@/components/marketing/Prose";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy",
  description: "How Contrail handles your learning data: progress is stored in your own browser, with no accounts, tracking or advertising.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <Prose eyebrow="About" title="Privacy" updated="October 2026">
      <p>
        Contrail is designed to collect as little as possible. You can learn without creating an account, and we do not ask for your name, email address or any other
        contact details.
      </p>
      <h2>What is stored and where</h2>
      <p>
        Your learning progress (lessons completed, answers, XP, streaks, achievements, your daily goal, reminder preferences and an optional display name) is saved in your
        browser&apos;s local storage on the device you use. It is not sent to us. Each browser and device keeps its own separate progress.
      </p>
      <p>Your device&apos;s time zone is stored with your progress so that streaks and daily goals follow your local calendar days.</p>
      <h2>What we don&apos;t do</h2>
      <ul>
        <li>No advertising, and no selling or sharing of data.</li>
        <li>No analytics or tracking scripts, and no third-party cookies.</li>
        <li>No emails or push notifications. Reminders only appear inside the app.</li>
      </ul>
      <h2>Your control</h2>
      <p>On the Settings page you can download a copy of your progress as a JSON file or reset it completely. Clearing your browser&apos;s site data also removes it.</p>
      <h2>Hosting</h2>
      <p>
        The website is served by a hosting provider that may keep standard server logs (such as IP address and pages requested) for security and reliability. Those logs do not
        include your learning progress.
      </p>
      <h2>Younger learners</h2>
      <p>Because Contrail collects no personal information, it can be used without sharing anything about yourself. Parents and teachers are welcome to review this page.</p>
      <h2>Changes</h2>
      <p>If a future version adds optional accounts or email reminders, this page will be updated first and those features will ask for clear consent.</p>
    </Prose>
  );
}
