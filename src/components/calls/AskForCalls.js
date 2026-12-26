"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth/useAuth";
import { GoogleSignInButton } from "@/components/auth/AccountControls";
import { LogoMark } from "@/components/brand/Logo";
import { PipMood } from "@/components/brand/PipMood";
import { AddToScreen, Check, Share, X } from "@/components/icons";
import { Centered, SessionSkeleton } from "@/components/practice/PracticeSession";
import { useProgress } from "@/components/providers/ProgressProvider";
import { Button } from "@/components/ui/Button";
import { safeNextPath } from "@/lib/auth/redirect";
import { CALL_HOURS } from "@/lib/calls/hours";
import { browserTimeZone, dayKey } from "@/lib/progress/dates";
import { moodWords } from "@/lib/tally/mood-words";
import { toasts } from "@/lib/toasts";
import { HourChoice } from "./HourChoice";
import { calls, useCalls } from "./useCalls";
import { PROBLEMS, hourLabel, howToAllow } from "./words";

/** "Should Pip call you?", asked once after a lesson. `?next=` is the page the learner was on the way to. */
export function AskForCalls() {
  const { bfcacheId } = useRouter(); // a fresh visit starts afresh; back and forward restore it
  const next = safeNextPath(useSearchParams().get("next"));
  const state = useCalls();
  if (!state) return <SessionSkeleton />;
  return <Ask key={bfcacheId} next={next} state={state} />;
}

function Ask({ next, state }) {
  const router = useRouter();
  const { progress } = useProgress();
  const [onArrival] = useState(state.hour);
  const [hour, setHour] = useState(CALL_HOURS[0].hour);
  const [status, setStatus] = useState(); // "working", then "done"
  const [problem, setProblem] = useState(null);
  const { support, homeScreen } = state;

  const asks = support === "ready" || support === "iphone";
  useEffect(() => {
    if (asks) calls.markAsked();
  }, [asks]);

  if (onArrival !== null) {
    return (
      <Centered title="Pip calls are on" body={`Pip calls after ${hourLabel(onArrival)} on days you haven't studied yet.`}>
        <Button href={next}>Continue</Button>
        <Button href="/settings#calls" variant="secondary">
          Change in Settings
        </Button>
      </Centered>
    );
  }
  if (support === "blocked") {
    return (
      <Centered title="Notifications are blocked" body={howToAllow(homeScreen)}>
        <Button href={next}>Continue</Button>
      </Centered>
    );
  }
  if (support === "iphone") return <OnIphone next={next} />;
  if (support !== "ready") {
    return (
      <Centered title="Pip can't call here" body="This browser doesn't show notifications from websites. Everything else works as usual.">
        <Button href={next}>Continue</Button>
      </Centered>
    );
  }

  const turnOn = async () => {
    setStatus("working");
    setProblem(null);
    const timeZone = browserTimeZone();
    const result = await calls.turnOn(hour, { timeZone, today: dayKey(new Date(), timeZone) });
    if (result !== "on") {
      setStatus(undefined);
      setProblem(PROBLEMS[result] ?? null);
      return;
    }
    setStatus("done");
    toasts.show({ tone: "good", text: `Done. Pip calls after ${hourLabel(hour)}.` });
    router.push(next);
  };

  return (
    <Screen
      next={next}
      eyebrow={progress?.lessonsCompleted === 1 ? "First lesson done" : null}
      title="Should Pip call you?"
      line="A short message on days you haven't studied yet. No account needed."
      actions={
        <>
          <Button size="lg" block status={status} labels={["Asking your browser", "Pip will call"]} onClick={turnOn}>
            Yes, call me
          </Button>
          <Button size="lg" variant="ghost" block href={next}>
            Not now
          </Button>
        </>
      }
    >
      <HourChoice name="ask-hour" hour={hour} onChange={setHour} disabled={Boolean(status)} />
      <ul className="mt-5 grid gap-3">
        {["One a day at most", "Never at night or in school hours", "Stops by itself if you stop coming"].map((promise) => (
          <li key={promise} className="flex items-center gap-3 text-soft">
            <Check className="h-5 w-5 text-sign" /> {promise}
          </li>
        ))}
      </ul>
      <p role="alert" className="mt-4 text-sm text-bad empty:hidden">
        {problem}
      </p>
    </Screen>
  );
}

/** Apple lets a website call only from the Home Screen, where it is an app of its own with nothing saved in it yet. */
function OnIphone({ next }) {
  const auth = useAuth();
  const steps = [
    ["Tap Share", <Share key="share" className="h-6 w-6 text-sign" />],
    ["Tap Add to Home Screen", <AddToScreen key="add" className="h-6 w-6 text-sign" />],
    ["Open PilotPip from there", <LogoMark key="logo" className="h-7 w-7" />],
  ];
  return (
    <Screen
      next={next}
      title="One extra step on iPhone"
      line="iPhones and iPads only let Pip call from your Home Screen. You only do this once."
      actions={
        <Button size="lg" block href={next}>
          Got it
        </Button>
      }
    >
      <ol className="grid gap-3">
        {steps.map(([step, icon], i) => (
          <li key={step} className="flex items-center gap-4 rounded-control bg-card p-3 pr-5 shadow-card">
            <span aria-hidden="true" className="tabular grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-well font-bold text-soft shadow-sunk">
              {i + 1}
            </span>
            <span className="flex-1 font-medium text-ink">{step}</span>
            {icon}
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm leading-relaxed text-soft">
        {auth.status === "signed-in"
          ? "PilotPip starts empty there. Sign in again and your progress comes along."
          : auth.canSignIn
            ? "PilotPip starts empty there. To bring your progress along, sign in here first, then sign in again there."
            : "PilotPip starts empty there. What you've done so far stays in this browser."}
      </p>
      {auth.canSignIn && (
        <div className="mt-3">
          <GoogleSignInButton block next={`/calls?next=${encodeURIComponent(next)}`} />
        </div>
      )}
    </Screen>
  );
}

function Screen({ next, eyebrow, title, line, actions, children }) {
  return (
    <div className="flex min-h-dvh flex-col bg-ground">
      <header className="sticky top-(--strip) z-20 bg-ground">
        <div className="mx-auto flex h-14 max-w-xl items-center px-3">
          <Link href={next} className="grid h-11 w-11 place-items-center rounded-button text-soft hover:bg-key hover:text-ink" aria-label="Not now">
            <X className="h-6 w-6" />
          </Link>
        </div>
      </header>
      <main className="flex-1">
        <div className="mx-auto max-w-xl pb-8 sm:px-6">
          <PipMood mood="waiting" title={moodWords({ mood: "waiting", daysAway: 0 }).picture} loops={2} className="aspect-video sm:rounded-card" />
          <div className="px-4 pt-6 sm:px-0">
            {eyebrow && <p className="mb-1 text-sm font-medium text-link">{eyebrow}</p>}
            <h1 className="text-3xl font-semibold text-ink">{title}</h1>
            <p className="mb-5 mt-2 leading-relaxed text-soft">{line}</p>
            {children}
          </div>
        </div>
      </main>
      <div className="sticky bottom-0 z-20 border-t border-hair bg-rail pb-safe">
        <div className="mx-auto grid max-w-xl gap-1 px-4 py-3 sm:px-6">{actions}</div>
      </div>
    </div>
  );
}
