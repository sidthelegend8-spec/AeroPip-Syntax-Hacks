"use client";

import { useEffect } from "react";
import { calls } from "@/components/calls/useCalls";
import { useProgress } from "@/components/providers/ProgressProvider";
import { downloadProgress } from "@/lib/progress/download";
import { SAVE_PROBLEMS } from "@/lib/problems";
import { toasts } from "@/lib/toasts";
import { watchVersion } from "@/lib/version";

/** Turns a failed save, and a newer PilotPip, into pop-up messages, and lets Pip know about each day of study. Draws nothing itself. */
export function AppMessages() {
  const { saveError, actions, progress, today, timeZone } = useProgress();

  const lastDay = progress?.activityDays.reduce((last, day) => (day <= today && day > last ? day : last), "");
  useEffect(() => {
    if (lastDay) calls.studied(lastDay, timeZone);
  }, [lastDay, timeZone]);

  useEffect(() => {
    if (!saveError) return undefined;
    const { text, action } = SAVE_PROBLEMS[saveError] ?? SAVE_PROBLEMS.default;
    const run = saveError === "storage-full" ? () => downloadProgress(actions.exportData()) : actions.retrySave;
    const id = toasts.show({ tone: "bad", text, action: { label: action, run } });
    return () => toasts.close(id);
  }, [saveError, actions]);

  useEffect(
    () =>
      watchVersion(() => {
        toasts.show({ tone: "info", text: "PilotPip was just updated.", action: { label: "Refresh", run: () => window.location.reload() } });
      }),
    [],
  );

  return null;
}
