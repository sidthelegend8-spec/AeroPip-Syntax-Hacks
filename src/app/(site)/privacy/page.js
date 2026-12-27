import Link from "next/link";
import { ContactEmail, LegalDocument } from "@/components/marketing/LegalDocument";
import { downloadBytes, megabytes } from "@/lib/flare/model";
import { LEGAL } from "@/lib/legal";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How PilotPip handles information: no account needed, no ads and no data sales. Progress stays in your browser unless you sign in with Google to save it to an account.",
  path: "/privacy",
});

const SECTIONS = [
  {
    id: "short-version",
    title: "Short version",
    body: (
      <ul>
        <li>You do not need an account. Without one, your progress is saved only in your browser and is not sent to us.</li>
        <li>
          If you turn on Pip calls (notifications), we store an address for your browser, the time you picked, your time zone and the last day you studied. No name or account is
          attached.
        </li>
        <li>If you choose to sign in with Google, we store your name, email address, profile picture and progress, so you can use them on any device.</li>
        <li>
          Flare, the study helper, works on your device. What you type to it is not sent to us or to anyone else. If you choose to download its AI model, the company that hosts the
          model sees your IP address.
        </li>
        <li>We do not sell your data, run ads or follow you to other sites.</li>
        <li>We count page views with a tool from our hosting provider that does not use cookies, so we know which pages people use.</li>
        <li>If you send a report or feedback, we receive what you wrote, the page you were on and your type of browser. We do not ask who you are.</li>
        <li>You can delete your progress, or your whole account, at any time on the Settings page.</li>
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
          You can use every lesson without giving us your name, email address or other contact details. Signing in is optional and only for people aged 13 and older. If you
          believe a child under 13 has signed in or sent us personal data, for example by email or in a report, contact <ContactEmail /> and we will delete it as soon as we can.
        </p>
      </>
    ),
  },
  {
    id: "what-we-collect",
    title: "What we collect",
    body: (
      <>
        <h3>3.1 Without an account, your progress stays in your browser</h3>
        <p>
          If you use PilotPip without signing in, your lesson progress, answers, XP, streaks, achievements, daily goal, review list, reminder preferences, Pip&apos;s stage and
          any display name you choose are saved only in your browser on the device you use. Your device&apos;s time zone is saved with them so that streaks and daily goals
          follow your local calendar days.
        </p>
        <p>This progress is not sent to us, and we do not keep a copy. Because it is only on your device:</p>
        <ul>
          <li>It does not move to another device or browser.</li>
          <li>It can be lost if you clear your browser data, use private browsing, or change devices.</li>
          <li>We cannot recover it.</li>
        </ul>
        <p>If you turn on Pip calls, we receive one thing from it: the last day you studied. Section 3.9 says how that works.</p>
        <p>
          You can download a copy at any time from the <Link href="/settings">Settings</Link> page.
        </p>

        <h3>3.2 If you sign in with Google</h3>
        <p>Signing in is optional. It saves your progress to an account, so you can use it on any device. When you sign in, we store:</p>
        <ul>
          <li>
            <strong>From Google:</strong> your name, email address, profile picture and Google account ID. We do not keep the access that Google gives us to check these. We never
            see your Google password, and we do not ask for your contacts, your files or anything else in your Google account.
          </li>
          <li>
            <strong>About each sign-in:</strong> when you signed in and when that sign-in runs out, about a week after your last visit.
          </li>
          <li>
            <strong>Your progress and settings:</strong> each answer, finished lesson and practice session with its date and time, half-finished lessons, display name, daily goal,
            time zone and reminder choices.
          </li>
        </ul>
        <p>
          When you sign in for the first time on a device, what you did there without an account moves into your account. A copy of your account&apos;s progress is also kept in
          your browser, so lessons work without a connection. Signing out removes that copy once everything in it has been saved to your account.
        </p>
        <p>
          Accounts are stored for us in the United States by Neon, our database provider. Only you can see your progress on the Service: there are no public profiles
          or leaderboards. We look at an account only to fix a problem, keep the Service secure or answer a request from you.
        </p>

        <h3>3.3 Information collected automatically</h3>
        <p>
          Our hosting provider, Vercel Inc., receives standard technical information when your browser asks for a page: your IP address,
          browser and device type, the pages requested, and the time of each request. These request logs are used only to deliver the Service, keep it secure and reliable, and
          fix errors. Vercel handles them under its own{" "}
          <a href="https://vercel.com/legal/privacy-policy" rel="noreferrer">
            privacy policy
          </a>
          .
        </p>
        <h3>3.4 Page views</h3>
        <p>
          We use Vercel Web Analytics, a tool from our hosting provider, to count visits. When you open a page, your browser sends Vercel:
        </p>
        <ul>
          <li>The page address, without anything after a question mark in it.</li>
          <li>The address of the site or app that brought you here, if your browser shares it.</li>
          <li>The date and time.</li>
          <li>Your browser, operating system and type of device.</li>
        </ul>
        <p>
          Vercel also works out your approximate location (country, region and city) from the request. To count each visitor once, it makes a code from the request and throws it
          away after 24 hours. It does not use cookies, and the code cannot follow you to other sites. We see only totals, such as how many people opened a page. Your account, answers,
          progress, display name and recordings are never part of this.
        </p>
        <p>We do not use tracking pixels, advertising tools or social media plugins.</p>

        <h3>3.5 Cookies and browser storage</h3>
        <p>
          PilotPip does not set cookies unless you sign in. If you do, it sets cookies that keep you signed in and keep your account safe. They are used for nothing else, and
          signing out removes them. While you are signing in, Google uses cookies on its own pages too.
        </p>
        <p>
          PilotPip also uses storage in your browser, such as local storage, to save your progress and settings and, while you are signed in, your name, email address and picture
          address. We do not use advertising cookies, and we do not let advertisers or social networks track you on the Service.
        </p>

        <h3>3.6 Messages you send us</h3>
        <p>
          If you email us, for example to report an error, ask a question or make a privacy request, we receive your email address and whatever you include in your message. Do
          not send sensitive personal data. We use messages only to reply to you and to improve the Service.
        </p>

        <h3>3.7 Reports and feedback</h3>
        <p>PilotPip has buttons for reporting a problem and sharing an idea. Using them is optional. When you send one, we receive:</p>
        <ul>
          <li>The option you chose and anything you wrote.</li>
          <li>The page you were on and, if you reported a question, which question it was.</li>
          <li>Your type of browser and device, and the size of your screen.</li>
          <li>If a page stopped working, a short error code that helps us find the cause. It says nothing about you.</li>
          <li>The date and time.</li>
        </ul>
        <p>
          We do not ask for your name or contact details, so please leave them out. A report does not include your account, your answers, your progress or your display
          name, and we do not save your IP address with it. We use reports only to fix problems and improve the Service. They are stored for us in the United States by Neon, our
          database provider.
        </p>

        <h3>3.8 Microphone, in the Radio practice lab</h3>
        <p>
          The Radio practice lab has an optional button that records you saying a radio call, so you can hear yourself. Your browser asks for permission the first time you press
          it, and the microphone is off again as soon as the recording ends. The recording stays in the open page on your device. It is never sent to us or anyone else, and it is
          never saved: it is gone when you record again, go to another call or leave the page. Everything else in the lab works without a microphone.
        </p>

        <h3>3.9 Pip calls</h3>
        <p>
          Pip calls are notifications on days you have not studied yet. They are optional, they work without an account, and they are off until you turn them on and your browser
          asks you too. If you do, we store:
        </p>
        <ul>
          <li>The address that your browser&apos;s notification service made for this browser, and two keys that lock each message so that only this browser can read it.</li>
          <li>The time you picked and your time zone.</li>
          <li>The last day you studied, or the day you turned calls on if that is later.</li>
          <li>The day of the last call, so that Pip never calls twice in a day, and when you turned calls on.</li>
        </ul>
        <p>
          We do not store your name, your account or what you studied with this, even if you are signed in. We use it only to decide when to call and to send the call. It is stored
          for us in the United States by Neon, our database provider.
        </p>
        <p>
          Each call goes through the notification service of your browser&apos;s maker: Google, Apple, Mozilla or Microsoft. That service learns that PilotPip sent this browser a
          message, and when, but it cannot read the message.
        </p>

        <h3 id="flare" className="scroll-mt-24">
          3.10 Flare, the study helper
        </h3>
        <p>
          Flare answers questions about your progress and our lessons. Using it is optional. It runs in your browser: your questions, its answers and the progress it counts are not
          sent to us or to anyone else, and no AI is trained with them.
        </p>
        <p>
          Your latest messages are saved in your browser so that you can read them again. Anyone who uses the same browser profile can read them. They are deleted when you sign in,
          sign out, reset your progress or clear them.
        </p>
        <p>
          On a computer, you can also download a small open AI model that writes study tips. Nothing is downloaded until you press the download button, which shows the size: about{" "}
          {megabytes(downloadBytes("webgpu"))} or {megabytes(downloadBytes("wasm"))}, depending on your computer. The model comes from Hugging Face, Inc., a company that hosts open AI models. As with any
          download, it receives your IP address, your type of browser, the files you ask for, the time, and that the download is for PilotPip. It does not receive your questions, your
          name or your progress, and we tell your browser not to send it cookies. It handles this information under its own{" "}
          <a href="https://huggingface.co/privacy" rel="noreferrer">
            privacy policy
          </a>
          . Once the model is on your computer, it writes there, and it stays there until you remove it.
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
          <li>Provide the lessons and show your progress.</li>
          <li>If you sign in, know it is you and keep your progress the same on all your devices.</li>
          <li>Send Pip calls, if you turn them on.</li>
          <li>Let Flare count your progress and find lesson answers, on your own device.</li>
          <li>Keep the Service secure, prevent abuse and fix errors.</li>
          <li>See which pages people use, so we know what to improve.</li>
          <li>Fix the problems people report and improve the Service with their ideas.</li>
          <li>Reply to questions, feedback, error reports and privacy requests sent by email.</li>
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
            With service providers that run the Service for us, such as our hosting and page view provider (Vercel), the provider that stores accounts, progress, reports,
            feedback and Pip calls (Neon) and our email provider. They may use it only to provide those services.
          </li>
          <li>With Google, only if you sign in: Google learns that you signed in to PilotPip. We do not send Google your progress.</li>
          <li>
            With the notification service of your browser&apos;s maker (Google, Apple, Mozilla or Microsoft), only if you turn on Pip calls. It delivers our messages and cannot read
            them.
          </li>
          <li>
            With Hugging Face, only if you download Flare&apos;s AI model: your browser gets the files from Hugging Face, which then sees your IP address. Section 3.10 says more.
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
          <strong>Progress without an account</strong> stays in your browser until you reset it or clear your browser data. We do not keep a copy.
        </li>
        <li>
          <strong>Your account and its progress</strong> are kept until you delete them. Our database provider may hold a deleted account in its backups for a short time after
          that. A sign-in that has run out is deleted within about a week.
        </li>
        <li>
          <strong>Request logs</strong> are kept by Vercel for a limited time under its own retention rules.
        </li>
        <li>
          <strong>Page views</strong> are also kept by Vercel under its own retention rules. The code that counts each visitor once is thrown away after 24 hours.
        </li>
        <li>
          <strong>Reports and feedback</strong> are deleted after 12 months, or sooner.
        </li>
        <li>
          <strong>Pip calls:</strong> what we store for them is deleted when you turn them off, or after the last call, about a week after you last studied. If you come back and
          study with calls still on, your browser sends it again. Anything left over is deleted within about three weeks.
        </li>
        <li>
          <strong>Your chat with Flare</strong> stays in your browser, only the latest messages, until you clear it, sign in, sign out or reset your progress. The{" "}
          <strong>AI model</strong> stays until you remove it. We have neither.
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
            <strong>Your progress:</strong> on the <Link href="/settings">Settings</Link> page, choose &quot;Reset all progress&quot;. If you are signed in, this clears it from
            your account and all your devices. Without an account, you can also clear this site&apos;s data in your browser settings; we cannot do it for you because we do not
            have it. Download a copy first if you want to keep it.
          </li>
          <li>
            <strong>Your account:</strong> on the <Link href="/settings">Settings</Link> page, choose &quot;Delete my account&quot;. This deletes your account and everything in
            it straight away. You can also email <ContactEmail />. To remove PilotPip from the list of apps you have signed in to, use your Google account&apos;s settings.
          </li>
          <li>
            <strong>Reports and feedback:</strong> they have no name on them, so we cannot tell which ones are yours. To have one deleted, send another one that says what you
            wrote and roughly when, or email <ContactEmail />.
          </li>
          <li>
            <strong>Pip calls:</strong> turn them off on the <Link href="/settings">Settings</Link> page, in the same browser. Blocking notifications in your browser&apos;s own
            settings stops them too, and we then delete what we stored the next time Pip tries to call.
          </li>
          <li>
            <strong>Flare:</strong> choose &quot;Clear Flare data&quot; on the <Link href="/settings">Settings</Link> page or in Flare itself. It deletes the chat and the downloaded
            model from that browser.
          </li>
          <li>
            <strong>Emails you sent us:</strong> email <ContactEmail /> with the subject &quot;Delete my data&quot;.
          </li>
          <li>
            <strong>A child under 13:</strong> a parent or guardian can email <ContactEmail /> with the subject &quot;Delete child data&quot;.
          </li>
        </ul>
        <p>Resetting your progress and deleting your account cannot be undone.</p>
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
        The Service is served only over encrypted HTTPS connections. Accounts can be reached only through our own server, which checks who is signed in on every request. Because
        your progress and your chat with Flare are saved on your device, anyone who uses the same browser profile can see them. On a shared computer, sign out when you finish. No method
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
    title: "No connection to the FAA or flight schools",
    body: (
      <>
        <p>{LEGAL.independence}</p>
        <p>
          The FAA has not approved the Service. It is not a flight school or a complete ground school, and it cannot issue an instructor endorsement. See the{" "}
          <Link href="/disclaimer">educational disclaimer</Link> for details.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <>
        <p>
          <strong>On {LEGAL.updated}</strong> we added Flare, an optional study helper that runs on your device. Section 3.10 says what it keeps in your browser, and what Hugging Face
          sees if you download its AI model. If you do not use Flare, nothing changes.
        </p>
        <p>
          <strong>Also on December 26, 2026</strong> we added Pip calls, which are optional notifications. Section 3.9 says what we store for them. If you do not turn them on, nothing
          changes.
        </p>
        <p>
          <strong>On December 24, 2026</strong> we started running Google sign-in ourselves. Before that, Neon ran it for us. We now store less about each sign-in: no IP address and
          no type of browser. Section 3.2 says what we do store.
        </p>
        <p>
          <strong>Also on December 24, 2026</strong> we made it clearer that PilotPip is not connected to the FAA or any flight school.
        </p>
        <p>
          <strong>On December 23, 2026</strong> we added optional sign-in with Google, and buttons for sending reports and feedback. Section 3.7 says what we receive. If you do not
          sign in, nothing changes. We also moved reports and feedback to a new database provider, Neon.
        </p>
        <p>
          <strong>On December 22, 2026</strong> we started counting page views with Vercel Web Analytics. Section 3.4 says what is sent. Before that date we did not use any
          analytics.
        </p>
        <p>
          We may update this policy. We will change the date at the top of this page. If a change is important, we will post a notice on the Service before it takes effect. If we
          ever add email features, we will update this policy first, and those features will be optional. Continued use after a change means you accept
          the updated policy.
        </p>
      </>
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
