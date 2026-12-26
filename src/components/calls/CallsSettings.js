"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Switch } from "@/components/ui/Switch";
import { CALL_HOURS } from "@/lib/calls/hours";
import { browserTimeZone, dayKey } from "@/lib/progress/dates";
import { HourChoice } from "./HourChoice";
import { calls, useCalls } from "./useCalls";
import { PROBLEMS, howToAllow } from "./words";

/** Pip's calls on the Settings page. Draws nothing while the site has them switched off. */
export function CallsSettings() {
  const state = useCalls();
  if (!state || state.support === "off") return null;
  return (
    <Card as="section" aria-labelledby="calls-title" id="calls" className="scroll-mt-24 p-5 sm:p-6">
      <h2 id="calls-title" className="text-lg font-semibold text-ink">
        Pip calls
      </h2>
      <p className="mt-1 text-sm text-soft">
        A notification on days you haven&apos;t studied yet: at most one a day, never at night or in school hours. If you stay away, Pip stops after a week.
      </p>
      <Choice {...state} />
    </Card>
  );
}

function Choice({ support, hour, homeScreen }) {
  const [wanted, setWanted] = useState(null); // the hour being saved
  const [problem, setProblem] = useState(null);

  if (support === "blocked") return <Note>Your browser is blocking them. {howToAllow(homeScreen)}</Note>;
  if (support === "none") return <Note>This browser doesn&apos;t show notifications from websites. On an iPhone, open pilotpip.com in Safari.</Note>;
  if (support === "iphone") {
    return (
      <Button href="/calls?next=/settings" variant="secondary" className="mt-4">
        Set up on this device
      </Button>
    );
  }

  const turnOn = async (to) => {
    setWanted(to);
    setProblem(null);
    const timeZone = browserTimeZone();
    const result = await calls.turnOn(to, { timeZone, today: dayKey(new Date(), timeZone) });
    setWanted(null);
    setProblem(PROBLEMS[result] ?? null);
  };
  const turnOff = () => {
    setProblem(null);
    calls.turnOff();
  };
  const shown = wanted ?? hour;

  return (
    <>
      <div className="mt-2">
        <Switch id="calls-on" label="Call me on this device" checked={shown !== null} onChange={(on) => (on ? turnOn(CALL_HOURS[0].hour) : turnOff())} />
      </div>
      {shown !== null && <HourChoice name="settings-hour" hour={shown} onChange={turnOn} disabled={wanted !== null} />}
      <p role="alert" className="mt-3 text-sm text-bad empty:hidden">
        {problem}
      </p>
    </>
  );
}

const Note = ({ children }) => <p className="mt-4 rounded-control bg-well px-4 py-3 text-sm leading-relaxed text-soft shadow-sunk">{children}</p>;
