"use client";

import { Lock } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { RollingDashes } from "@/components/ui/Marks";
import { Meter } from "@/components/ui/Meter";
import { Notice } from "@/components/ui/Notice";
import { VOICE_BYTES } from "@/lib/voice/model.mjs";
import { radio, useRadio, useStored } from "./use-radio";

const MB = Math.round(VOICE_BYTES / 1e6);
const PROBLEMS = {
  network: "The download stopped. Check your connection and try again: it carries on where it left off.",
  checksum: "A part of the download arrived damaged, so it was not used. Please try again.",
  engine: "The speech model could not run in this browser. You can still do everything by tapping.",
};

/** Everything before the talk button works: turning voice on, the download, and a microphone that is blocked. */
export function VoicePanel({ title = "Say it out loud", children }) {
  const { power, done, total, problem } = useRadio();
  const stored = useStored();

  if (power === "off") {
    return (
      <section aria-label="Voice" className="grid gap-4 rounded-card bg-card p-5 shadow-card">
        <div className="grid gap-1">
          <h3 className="text-xl font-semibold">{title}</h3>
          <p className="leading-relaxed text-soft">{children}</p>
        </div>
        {problem && <Notice kind="bad">{PROBLEMS[problem] ?? PROBLEMS.engine}</Notice>}
        <Button size="lg" onClick={radio.turnOn}>
          {stored ? "Turn on voice" : `Turn on voice (${MB} MB)`}
        </Button>
        <p className="flex items-start gap-2 text-sm text-soft">
          <Lock className="mt-0.5 h-4 w-4 text-link" />
          {stored ? "" : "One download, and then the AI stays on this device. "}Your voice is never sent anywhere or saved.
        </p>
      </section>
    );
  }

  const percent = total ? Math.floor((done / total) * 100) : 0;
  return (
    <section aria-label="Voice" className="grid gap-3 rounded-card bg-card p-5 shadow-card">
      <p className="flex items-center gap-3 font-semibold" role="status">
        <RollingDashes className="text-link" />
        {power === "downloading" ? "Getting the speech model" : "Starting the speech model"}
      </p>
      <Meter value={power === "downloading" ? percent : 100} max={100} label="Speech model" />
      <p className="text-sm text-soft">
        {power === "downloading" ? `${percent}%. This happens once, then it stays on this device.` : "Almost there. The first start takes a little longer."} If your browser asks for the microphone, choose Allow.
      </p>
    </section>
  );
}
