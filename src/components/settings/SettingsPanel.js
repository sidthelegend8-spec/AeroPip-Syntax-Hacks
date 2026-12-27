"use client";

import { useState } from "react";
import { Check, Download, Trash2 } from "@/components/icons";
import { AccountCard } from "@/components/auth/AccountControls";
import { CallsSettings } from "@/components/calls/CallsSettings";
import { useProgress } from "@/components/providers/ProgressProvider";
import { ConfirmButton } from "@/components/flare/ConfirmButton";
import { FeedbackCard } from "@/components/reports/ReportButtons";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { Switch } from "@/components/ui/Switch";
import { downloadProgress } from "@/lib/progress/download";
import { DAILY_GOALS } from "@/lib/progress/events";
import { PERSISTENCE_COPY } from "@/lib/progress/stores";
import { toasts } from "@/lib/toasts";

/** Flare is only loaded when somebody uses it, so it is fetched for the tap. */
async function clearFlare(what) {
  const { flare } = await import("@/components/flare/flare");
  await flare[what]();
}

export function SettingsPanel() {
  const { profile, actions, mode, timeZone } = useProgress();
  const [name, setName] = useState(profile.displayName);
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetFailed, setResetFailed] = useState(false);
  const tooLong = name.trim().length > 40;

  const saveName = async (e) => {
    e.preventDefault();
    if (tooLong) return;
    await actions.updateProfile({ displayName: name.trim() });
    setSaved(true);
  };

  const askToReset = () => {
    setResetFailed(false);
    setConfirmReset(true);
  };

  const reset = async () => {
    setResetting(true);
    const done = await actions.reset();
    setResetting(false);
    setResetFailed(!done);
    if (!done) return;
    clearFlare("clearChat").catch(() => {}); // it can hold old numbers
    setName("");
    setConfirmReset(false);
    toasts.show({ tone: "good", text: "Progress reset. You're starting fresh." });
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:py-10">
      <header>
        <p className="font-display text-sm font-medium text-muted">Settings</p>
        <h1 className="mt-1 text-3xl font-semibold text-ink sm:text-[2.1rem]">Settings</h1>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-6">
        <Card as="section" aria-labelledby="account-title" id="account" className="scroll-mt-24 p-5 sm:p-6">
          <h2 id="account-title" className="mb-3 text-lg font-semibold text-ink">
            Account
          </h2>
          <AccountCard />
        </Card>

        <Card as="section" aria-labelledby="profile-title" className="p-5 sm:p-6">
          <h2 id="profile-title" className="text-lg font-semibold text-ink">
            Profile
          </h2>
          <p className="mt-1 text-sm text-soft">How PilotPip greets you on the dashboard.</p>
          <form onSubmit={saveName} className="mt-4 grid gap-2">
            <label htmlFor="settings-name" className="font-display text-sm font-semibold text-ink">
              Display name
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="settings-name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSaved(false);
                }}
                maxLength={60}
                aria-invalid={tooLong}
                aria-describedby="settings-name-help"
                className="h-12 w-full min-w-0 rounded-control bg-well px-4 text-ink shadow-sunk focus:outline-3 focus:outline-sign"
                placeholder="Optional"
              />
              <Button type="submit" variant="secondary" className="shrink-0" disabled={tooLong || name.trim() === profile.displayName}>
                Save name
              </Button>
            </div>
            <p id="settings-name-help" className={`text-xs ${tooLong ? "text-bad" : "text-muted"}`} aria-live="polite">
              {tooLong ? "Please keep it to 40 characters or fewer." : saved ? "Saved." : "Used only to greet you on the dashboard."}
            </p>
          </form>
        </Card>

        <Card as="section" aria-labelledby="goal-title" id="goal" className="scroll-mt-24 p-5 sm:p-6">
          <h2 id="goal-title" className="text-lg font-semibold text-ink">
            Daily goal
          </h2>
          <p className="mt-1 text-sm text-soft">Pick something you can keep up. Changing it doesn&apos;t affect XP you&apos;ve already earned.</p>
          <fieldset className="mt-4">
            <legend className="sr-only">Daily XP goal</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {DAILY_GOALS.map((g) => {
                const on = profile.dailyGoal === g.xp;
                return (
                  <label
                    key={g.xp}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-control px-4 py-3 ring-1 ring-inset transition-colors has-focus-visible:outline-3 has-focus-visible:outline-sign ${
                      on ? "bg-key ring-2 ring-sign" : "bg-key ring-transparent shadow-card hover:bg-shape"
                    }`}
                  >
                    <span>
                      <span className="flex items-center gap-1.5 font-display font-semibold text-ink">
                        {g.label} {on && <Check aria-hidden="true" className="h-4 w-4 text-link" />}
                      </span>
                      <span className="block text-xs text-soft">{g.hint}</span>
                    </span>
                    <span className="tabular text-sm font-bold text-ink">{g.xp} XP</span>
                    <input type="radio" name="settings-goal" className="sr-only" checked={on} onChange={() => actions.updateProfile({ dailyGoal: g.xp })} />
                  </label>
                );
              })}
            </div>
          </fieldset>
        </Card>

        <Card as="section" aria-labelledby="reminders-title" className="p-5 sm:p-6">
          <h2 id="reminders-title" className="text-lg font-semibold text-ink">
            Reminders
          </h2>
          <p className="mt-1 text-sm text-soft">Reminders appear on your dashboard while you use PilotPip. We don&apos;t send emails.</p>
          <div className="mt-2 divide-y divide-hair">
            <Switch
              id="remind-goal"
              label="Daily goal prompt"
              description="Show how much XP is left toward today's goal."
              checked={profile.reminders.dailyGoal}
              onChange={(v) => actions.updateProfile({ reminders: { ...profile.reminders, dailyGoal: v } })}
            />
            <Switch
              id="remind-streak"
              label="Streak prompt"
              description="Show a note when today's activity would keep your streak going."
              checked={profile.reminders.streak}
              onChange={(v) => actions.updateProfile({ reminders: { ...profile.reminders, streak: v } })}
            />
          </div>
        </Card>

        <CallsSettings />

        <Card as="section" aria-labelledby="data-title" className="p-5 sm:p-6">
          <h2 id="data-title" className="text-lg font-semibold text-ink">
            Your data
          </h2>
          <p className="mt-1 text-sm text-soft">{PERSISTENCE_COPY[mode] ?? PERSISTENCE_COPY.local}</p>
          <p className="mt-1 text-xs text-muted">Days and streaks use your device&apos;s time zone: {timeZone}.</p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Button variant="secondary" onClick={() => downloadProgress(actions.exportData())}>
              <Download aria-hidden="true" className="h-4 w-4" /> Download my progress (JSON)
            </Button>
            <Button variant="secondary" className="text-bad" onClick={askToReset}>
              <Trash2 aria-hidden="true" className="h-4 w-4" /> Reset all progress
            </Button>
          </div>
          <div className="mt-5 border-t border-hair pt-4">
            <p className="text-sm text-soft">Your chat with Flare, and its download if you got one, are kept in this browser only.</p>
            <ConfirmButton
              sure="Yes, clear it"
              className="mt-3 max-sm:w-full"
              onConfirm={() =>
                clearFlare("clearAll").then(
                  () => toasts.show({ tone: "good", text: "Flare's data is cleared." }),
                  () => toasts.show({ tone: "bad", text: "That didn't work. Check your connection and try again." }),
                )
              }
            >
              Clear Flare data
            </ConfirmButton>
          </div>
        </Card>

        <FeedbackCard title="Help us improve PilotPip" text="Report a bug or share an idea." />
      </div>

      <Dialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset all progress?"
        description={`This deletes your XP, streak, achievements and lesson history ${mode === "account" ? "in your account, on every device" : "on this device"}. It can't be undone. You can download a copy first.`}
        actions={
          <>
            <Button variant="danger" status={resetting ? "working" : undefined} labels={["Resetting"]} onClick={reset}>
              Reset
            </Button>
            <Button onClick={() => setConfirmReset(false)}>Keep my progress</Button>
          </>
        }
      >
        {resetFailed && (
          <p role="alert" className="mt-3 text-sm text-bad">
            Nothing was deleted, because your account couldn&apos;t be reached. Check your connection and try again.
          </p>
        )}
      </Dialog>
    </div>
  );
}
