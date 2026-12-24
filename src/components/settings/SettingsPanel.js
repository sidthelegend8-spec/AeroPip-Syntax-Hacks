"use client";

import { useState } from "react";
import { Check, Download, Trash2 } from "lucide-react";
import { AccountCard } from "@/components/auth/AccountControls";
import { useProgress } from "@/components/providers/ProgressProvider";
import { FeedbackCard } from "@/components/reports/ReportButtons";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { Switch } from "@/components/ui/Switch";
import { DAILY_GOALS } from "@/lib/progress/events";
import { PERSISTENCE_COPY } from "@/lib/progress/stores";

export function SettingsPanel() {
  const { profile, actions, mode, timeZone } = useProgress();
  const [name, setName] = useState(profile.displayName);
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);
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
    setResetDone(false);
    setConfirmReset(true);
  };

  const exportData = () => {
    const blob = new Blob([JSON.stringify(actions.exportData(), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pilotpip-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:py-10">
      <header>
        <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">Settings</p>
        <h1 className="mt-1 text-3xl font-semibold text-navy sm:text-[2.1rem]">Settings</h1>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-6">
        <Card as="section" aria-labelledby="account-title" id="account" className="scroll-mt-24 p-5 sm:p-6">
          <h2 id="account-title" className="mb-3 text-lg font-semibold text-navy">
            Account
          </h2>
          <AccountCard />
        </Card>

        <Card as="section" aria-labelledby="profile-title" className="p-5 sm:p-6">
          <h2 id="profile-title" className="text-lg font-semibold text-navy">
            Profile
          </h2>
          <p className="mt-1 text-sm text-ink-soft">How PilotPip greets you on the dashboard.</p>
          <form onSubmit={saveName} className="mt-4 grid gap-2">
            <label htmlFor="settings-name" className="font-display text-sm font-semibold text-navy">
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
                className="h-12 w-full min-w-0 rounded-control bg-white px-4 text-navy ring-1 ring-inset ring-line-strong focus:outline-3 focus:outline-sky"
                placeholder="Optional"
              />
              <Button type="submit" variant="dark" className="shrink-0" disabled={tooLong || name.trim() === profile.displayName}>
                Save name
              </Button>
            </div>
            <p id="settings-name-help" className={`text-xs ${tooLong ? "text-alert" : "text-ink-muted"}`} aria-live="polite">
              {tooLong ? "Please keep it to 40 characters or fewer." : saved ? "Saved." : "Used only to greet you on the dashboard."}
            </p>
          </form>
        </Card>

        <Card as="section" aria-labelledby="goal-title" id="goal" className="scroll-mt-24 p-5 sm:p-6">
          <h2 id="goal-title" className="text-lg font-semibold text-navy">
            Daily goal
          </h2>
          <p className="mt-1 text-sm text-ink-soft">Pick something you can keep up. Changing it doesn&apos;t affect XP you&apos;ve already earned.</p>
          <fieldset className="mt-4">
            <legend className="sr-only">Daily XP goal</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {DAILY_GOALS.map((g) => {
                const on = profile.dailyGoal === g.xp;
                return (
                  <label
                    key={g.xp}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-control px-4 py-3 ring-1 ring-inset transition-colors has-focus-visible:outline-3 has-focus-visible:outline-sky ${
                      on ? "bg-sky-soft ring-2 ring-sky" : "bg-white ring-line-strong hover:bg-mist"
                    }`}
                  >
                    <span>
                      <span className="flex items-center gap-1.5 font-display font-semibold text-navy">
                        {g.label} {on && <Check aria-hidden="true" className="h-4 w-4 text-sky-ink" />}
                      </span>
                      <span className="block text-xs text-ink-soft">{g.hint}</span>
                    </span>
                    <span className="font-mono text-sm font-bold text-navy">{g.xp} XP</span>
                    <input type="radio" name="settings-goal" className="sr-only" checked={on} onChange={() => actions.updateProfile({ dailyGoal: g.xp })} />
                  </label>
                );
              })}
            </div>
          </fieldset>
        </Card>

        <Card as="section" aria-labelledby="reminders-title" className="p-5 sm:p-6">
          <h2 id="reminders-title" className="text-lg font-semibold text-navy">
            Reminders
          </h2>
          <p className="mt-1 text-sm text-ink-soft">Reminders appear on your dashboard while you use PilotPip. We don&apos;t send emails or push notifications.</p>
          <div className="mt-2 divide-y divide-line">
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

        <Card as="section" aria-labelledby="data-title" className="p-5 sm:p-6">
          <h2 id="data-title" className="text-lg font-semibold text-navy">
            Your data
          </h2>
          <p className="mt-1 text-sm text-ink-soft">{PERSISTENCE_COPY[mode] ?? PERSISTENCE_COPY.local}</p>
          <p className="mt-1 text-xs text-ink-muted">Days and streaks use your device&apos;s time zone: {timeZone}.</p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Button variant="secondary" onClick={exportData}>
              <Download aria-hidden="true" className="h-4 w-4" /> Download my progress (JSON)
            </Button>
            <Button variant="secondary" className="text-alert" onClick={askToReset}>
              <Trash2 aria-hidden="true" className="h-4 w-4" /> Reset all progress
            </Button>
          </div>
          {resetDone && (
            <p role="status" className="mt-3 text-sm text-success">
              Progress reset. You&apos;re starting fresh.
            </p>
          )}
        </Card>

        <FeedbackCard title="Help us improve PilotPip" text="Report a bug or share an idea." />
      </div>

      <Dialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset all progress?"
        description={`This deletes the XP, streaks, lesson history, achievements and review list ${
          mode === "account" ? "in your account, on every device" : "saved on this device for the profile you're using now"
        }. It can't be undone. Download your progress first if you want a copy.`}
        actions={
          <>
            <Button variant="secondary" onClick={() => setConfirmReset(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={async () => {
                if (!(await actions.reset())) return setResetFailed(true);
                setName("");
                setConfirmReset(false);
                setResetDone(true);
              }}
            >
              Reset progress
            </Button>
          </>
        }
      >
        {resetFailed && (
          <p role="alert" className="mt-3 text-sm text-alert">
            Nothing was deleted, because your account couldn&apos;t be reached. Check your connection and try again.
          </p>
        )}
      </Dialog>
    </div>
  );
}
