"use client";

import { useEffect } from "react";
import { useProgress } from "@/components/providers/ProgressProvider";
import { downloadProgress } from "@/lib/progress/download";
import { SAVE_PROBLEMS } from "@/lib/problems";
import { toasts } from "@/lib/toasts";
import { watchVersion } from "@/lib/version";

/** Turns a failed save, and a newer PilotPip, into pop-up messages. Draws nothing itself. */
export function AppMessages() {
  const { saveError, actions } = useProgress();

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
