import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { Page } from "@/components/ui/Page";
import { EXAMPLE_CALL } from "@/content/example";
import { MODELS, MODEL_CALLS, RESULTS, RESULT_CALLS } from "@/content/tests";
import { VOICE_BYTES, VOICE_MODEL } from "@/lib/voice/model.mjs";

export const metadata = { title: "How it works", description: "How an AI on your own device hears a radio call, how the call is marked, what we measured, and what it can't do." };

const STEPS = [
  { title: "You talk", text: "The sound goes from your microphone to a separate part of this page. It is never saved, and it never leaves your device." },
  { title: "The AI writes it down", text: "Moonshine, a small speech model, turns the sound into text. It is general purpose and knows nothing about flying.", example: EXAMPLE_CALL.heard },
  {
    title: "Our code finds the phrases",
    text: "Every call has a short list of phrases, right ones and wrong ones. Our code turns the text and each phrase into rows of sounds and looks for the closest match. That is how “skyhook 42” still becomes Skyhawk Four Two.",
    example: EXAMPLE_CALL.marks.map(([phrase]) => phrase).join(" / "),
  },
  { title: "Plain rules mark the call", text: "The AI never decides if you were right. Fixed rules, written from FAA books, check each part of the call and pick what the controller says back." },
];

const Row = ({ title, children }) => (
  <section className="grid gap-4 border-t border-hair py-10 first:border-0 first:pt-0 md:grid-cols-[15rem_1fr] md:gap-12">
    <h2 className="text-2xl font-semibold leading-tight">{title}</h2>
    <div className="grid max-w-2xl gap-4 text-lg leading-relaxed text-soft">{children}</div>
  </section>
);

const cell = "border-t border-hair py-2.5 pr-3 align-baseline";
const head = "pb-2 pr-3 text-sm font-semibold text-muted";

export default function HowItWorksPage() {
  return (
    <Page title="How it works" intro="A speech AI listens on your own device. Plain rules do the marking. When the app isn't sure what you said, it asks.">
      <Row title="From your voice to a mark">
        <ol className="grid gap-6">
          {STEPS.map(({ title, text, example }, i) => (
            <li key={title} className="grid grid-cols-[2rem_1fr] gap-4">
              <span className="grid h-8 w-8 place-items-center rounded-chip bg-sign font-mono text-lg font-bold text-on-sign">{i + 1}</span>
              <div>
                <h3 className="text-xl font-semibold text-ink">{title}</h3>
                <p className="mt-1">{text}</p>
                {example && <p className="mt-3 rounded-control bg-well px-4 py-3 font-mono text-base text-ink">{example}</p>}
              </div>
            </li>
          ))}
        </ol>
      </Row>

      <Row title="When it isn't sure">
        <p>A guess must never turn into your mistake. If two phrases sound too close, the app asks which one you said. If part of the call fits nothing, it isn&apos;t marked and you can say it again.</p>
        <p>You always see what the AI wrote down. If it still got you wrong, press “That&apos;s not what I said” and the try is taken back.</p>
      </Row>

      <Row title="Why this model">
        <p>
          We gave four free speech models the same {MODEL_CALLS} calls, mixed with cockpit noise, on one core of a desktop computer. Whisper Base got two more right, but you would wait four times as long for the
          controller to answer.
        </p>
        <table className="w-full text-left text-base tabular">
          <thead>
            <tr>
              <th className={head}>Model</th>
              <th className={head}>Size</th>
              <th className={head}>Right</th>
              <th className={head}>Usual wait</th>
            </tr>
          </thead>
          <tbody>
            {MODELS.map(({ name, megabytes, right, seconds, chosen }) => (
              <tr key={name} className={chosen ? "font-semibold text-link" : ""}>
                <td className={cell}>
                  {name}
                  {chosen && <span className="sr-only"> (the one we use)</span>}
                </td>
                <td className={cell}>{megabytes} MB</td>
                <td className={cell}>
                  {right} of {MODEL_CALLS}
                </td>
                <td className={cell}>{seconds} s</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Row>

      <Row title="How well it hears">
        <p>We then ran {RESULT_CALLS} calls from 24 voices through the finished app. Half of them had a real mistake in them, such as the wrong runway.</p>
        <table className="w-full text-left text-base tabular">
          <thead>
            <tr>
              <th className={head}>Sound</th>
              <th className={head}>Understood</th>
              <th className={head}>Asked again</th>
              <th className={head}>Got wrong</th>
            </tr>
          </thead>
          <tbody>
            {RESULTS.map(({ sound, right, asked, wrong }) => (
              <tr key={sound}>
                <td className={cell}>{sound}</td>
                <td className={cell}>{right}</td>
                <td className={cell}>{asked}</td>
                <td className={cell}>{wrong}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          <strong className="font-semibold text-ink">Read these numbers with care.</strong> The voices were made by a computer, and we set our limits on the same recordings. Real people, strong accents and cheap
          microphones will do worse. That is why the app asks, and why tapping always works.
        </p>
      </Row>

      <Row title="Your privacy">
        <p>
          The model is a one-time download of {Math.round(VOICE_BYTES / 1e6)} MB from this website. After that it runs in your browser and needs no internet to hear you. The part of the page that hears you is not allowed to contact any
          other website, and your browser enforces that.
        </p>
        <p>There is no account, no tracking and no server that stores anything. Your logbook stays in this browser, and you can clear it from the debrief.</p>
      </Row>

      <Row title="Flare, the helper">
        <p>
          Flare doesn&apos;t make up answers. It searches our lessons and your logbook, and shows the passage it found with a link. If the lessons don&apos;t cover your question, it says so. You can type to it, or ask out
          loud with the same speech model.
        </p>
      </Row>

      <Row title="What it can't do">
        <ul className="grid list-disc gap-2 pl-5 marker:text-link">
          <li>It understands the calls in its six missions, not every call a pilot could make.</li>
          <li>It speaks English only, and checks the way calls are made in the United States.</li>
          <li>It marks the words, not how calm or how fast you say them.</li>
          <li>It is practice, not flight training. A flight instructor has the last word.</li>
        </ul>
      </Row>

      <Row title="Who made this">
        <p>
          AeroPip was made by Siddharth Karthikeyan. It is the small sister of{" "}
          <a href="https://pilotpip.com" className="font-semibold text-link underline underline-offset-4">
            PilotPip
          </a>
          , a full ground-school course that Siddharth started in October 2026, before this hackathon.
        </p>
        <p>
          The radio missions, the loading lab, the performance lessons, Flare and the look were first built for PilotPip after December 19, 2026. The speech recognition, the practice flight and the debrief are new here,
          and the older code this app needed was written again.
        </p>
        <p>
          Most of the code was written with Claude, an AI by Anthropic. Siddharth chose what to build and how it should look, and decided what was good enough. The voices are computer voices from Kokoro, and the pictures were drawn
          and rendered for PilotPip.
        </p>
        <p>
          The speech model is{" "}
          <a href={`https://huggingface.co/${VOICE_MODEL.repo}`} className="font-semibold text-link underline underline-offset-4">
            Moonshine Base
          </a>{" "}
          by Useful Sensors (MIT license), run with Transformers.js and ONNX Runtime. The lessons and calls are based on free FAA books, named in each lesson and in the{" "}
          <Link href="/guide" className="font-semibold text-link underline underline-offset-4">
            radio guide
          </Link>
          .
        </p>
      </Row>

      <Button size="lg" href="/radio/first-call">
        Make your first radio call <ArrowRight />
      </Button>
    </Page>
  );
}
