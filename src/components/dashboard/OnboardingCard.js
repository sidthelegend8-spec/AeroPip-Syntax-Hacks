"use client";

import { useState } from "react";
import { GoogleSignInButton } from "@/components/auth/AccountControls";
import { useAuth } from "@/components/auth/useAuth";
import { useProgress } from "@/components/providers/ProgressProvider";
import { Button } from "@/components/ui/Button";
import { DAILY_GOALS } from "@/lib/progress/events";

/** First-visit setup: an optional display name and a daily goal. Everything can be changed later. */
export function OnboardingCard() {
  const { profile, actions } = useProgress();
  const auth = useAuth();
  const [name, setName] = useState(profile.displayName);
  const [goal, setGoal] = useState(profile.dailyGoal);
  const [saving, setSaving] = useState(false);
  const tooLong = name.trim().length > 40;

  const save = async (patch) => {
    setSaving(true);
    await actions.updateProfile({ ...patch, onboarded: true });
    setSaving(false);
  };

  return (
    <section aria-labelledby="onboard-title" className="overflow-hidden rounded-card border border-line bg-white shadow-card">
      <div className="bg-navy bg-graticule px-6 py-5 text-cloud">
        <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-sky">Before your first lesson</p>
        <h2 id="onboard-title" className="mt-1 text-2xl font-semibold">
          File your flight plan
        </h2>
        <p className="mt-1 text-sm text-cloud/75">Pick a daily goal you can keep. Short, regular sessions beat long, rare ones.</p>
      </div>
      <form
        className="grid gap-5 p-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (!tooLong) save({ displayName: name.trim(), dailyGoal: goal });
        }}
      >
        <div>
          <label htmlFor="display-name" className="font-display text-sm font-semibold text-navy">
            What should we call you? <span className="font-normal text-ink-muted">(optional)</span>
          </label>
          <input
            id="display-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
            autoComplete="nickname"
            aria-invalid={tooLong}
            aria-describedby="display-name-help"
            className="mt-1.5 h-12 w-full rounded-control bg-white px-4 text-navy ring-1 ring-inset ring-line-strong focus:outline-3 focus:outline-sky"
            placeholder="First name or nickname"
          />
          <p id="display-name-help" className={`mt-1 text-xs ${tooLong ? "text-alert" : "text-ink-muted"}`}>
            {tooLong ? "Please keep it to 40 characters or fewer." : "Only used to greet you. It stays on this device."}
          </p>
        </div>
        <fieldset>
          <legend className="font-display text-sm font-semibold text-navy">Daily goal</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {DAILY_GOALS.map((g) => (
              <label
                key={g.xp}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-control px-4 py-3 ring-1 ring-inset transition-colors has-focus-visible:outline-3 has-focus-visible:outline-sky ${
                  goal === g.xp ? "bg-sky-soft ring-2 ring-sky" : "bg-white ring-line-strong hover:bg-mist"
                }`}
              >
                <span>
                  <span className="block font-display font-semibold text-navy">{g.label}</span>
                  <span className="block text-xs text-ink-soft">{g.hint}</span>
                </span>
                <span className="font-mono text-sm font-bold text-navy">{g.xp} XP</span>
                <input type="radio" name="goal" value={g.xp} checked={goal === g.xp} onChange={() => setGoal(g.xp)} className="sr-only" />
              </label>
            ))}
          </div>
        </fieldset>
        {auth.canSignIn && (
          <div className="flex flex-col gap-3 rounded-control bg-mist p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-ink-soft">Optional: sign in with Google to keep your progress under your account on this device.</p>
            <GoogleSignInButton size="sm" label="Sign in with Google" />
          </div>
        )}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={() => save({})} disabled={saving}>
            Skip for now
          </Button>
          <Button type="submit" disabled={saving || tooLong}>
            Save and start learning
          </Button>
        </div>
      </form>
    </section>
  );
}
