"use client";

import { useEffect } from "react";
import { RefreshCw } from "@/components/icons";
import { FeedbackTrigger } from "@/components/reports/ReportButtons";
import { Button } from "@/components/ui/Button";
import { errorCode, isOldVersion } from "@/lib/problems";
import { ProblemScreen } from "./ProblemScreen";
import { StalledScene, TaxiingScene } from "./scenes";

/** Shown by every error.js. `retry` renders the broken part again; `as` is "div" inside the app frame. */
export function CrashScreen({ error, retry, as }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  if (isOldVersion(error)) {
    return (
      <ProblemScreen
        as={as}
        role="alert"
        scene={<TaxiingScene />}
        title="PilotPip was just updated"
        actions={
          <Button size="lg" onClick={() => window.location.reload()}>
            <RefreshCw aria-hidden="true" className="h-5 w-5" /> Refresh
          </Button>
        }
      >
        <p>Refresh to get the new version. Progress you&apos;ve already saved is safe.</p>
      </ProblemScreen>
    );
  }

  const code = errorCode(error);
  return (
    <ProblemScreen
      as={as}
      role="alert"
      scene={<StalledScene />}
      title="Something broke on our side"
      actions={
        <>
          <Button size="lg" onClick={() => retry()}>
            <RefreshCw aria-hidden="true" className="h-5 w-5" /> Try again
          </Button>
          <Button size="lg" variant="secondary" href="/learn">
            Go to my lessons
          </Button>
        </>
      }
      note={
        <>
          <FeedbackTrigger kind="bug" code={code} className="min-h-11 px-2 font-medium text-soft underline underline-offset-4 hover:text-ink">
            Report this problem
          </FeedbackTrigger>
          <p className="mt-1">
            Error code <span className="tabular">{code}</span>. Your report includes it for you.
          </p>
        </>
      }
    >
      <p>It wasn&apos;t you, and progress you&apos;ve already saved is safe. Trying again often fixes it.</p>
    </ProblemScreen>
  );
}
