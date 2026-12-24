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
    <section aria-labelledby="onboard-title" className="overflow-hidden rounded-card bg-card shadow-card">
      <div className="bg-card px-6 py-5 text-ink">
        <p className="font-display text-sm font-medium text-link">Before your first lesson</p>
        <h2 id="onboard-title" className="mt-1 text-2xl font-semibold">
          File your flight plan
        </h2>
        <p className="mt-1 text-sm text-soft">Pick a daily goal you can keep. Short, regular sessions beat long, rare ones.</p>
      </div>
      <form
        className="grid gap-5 p-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (!tooLong) save({ displayName: name.trim(), dailyGoal: goal });
        }}
      >
        <div>
          <label htmlFor="display-name" className="font-display text-sm font-semibold text-ink">
            What should we call you? <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id="display-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
            autoComplete="nickname"
            aria-invalid={tooLong}
            aria-describedby="display-name-help"
            className="mt-1.5 h-12 w-full rounded-control bg-card px-4 text-ink ring-1 ring-inset ring-rim focus:outline-3 focus:outline-sign"
            placeholder="First name or nickname"
          />
          <p id="display-name-help" className={`mt-1 text-xs ${tooLong ? "text-bad" : "text-muted"}`}>
            {tooLong ? "Please keep it to 40 characters or fewer." : "Only used to greet you."}
          </p>
        </div>
        <fieldset>
          <legend className="font-display text-sm font-semibold text-ink">Daily goal</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {DAILY_GOALS.map((g) => (
              <label
                key={g.xp}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-control px-4 py-3 ring-1 ring-inset transition-colors has-focus-visible:outline-3 has-focus-visible:outline-sign ${
                  goal === g.xp ? "bg-key ring-2 ring-sign" : "bg-card ring-rim hover:bg-key"
                }`}
              >
                <span>
                  <span className="block font-display font-semibold text-ink">{g.label}</span>
                  <span className="block text-xs text-soft">{g.hint}</span>
                </span>
                <span className="tabular text-sm font-bold text-ink">{g.xp} XP</span>
                <input type="radio" name="goal" value={g.xp} checked={goal === g.xp} onChange={() => setGoal(g.xp)} className="sr-only" />
              </label>
            ))}
          </div>
        </fieldset>
        {auth.canSignIn && (
          <div className="flex flex-col gap-3 rounded-control bg-key p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-soft">Optional: sign in with Google to save your progress and use it on any device.</p>
            <GoogleSignInButton size="sm" />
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
