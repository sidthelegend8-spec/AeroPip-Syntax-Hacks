"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useCalls } from "./useCalls";

/** On Learn, once PilotPip has been added to the Home Screen: the last step of turning Pip's calls on. */
export function CallsCard() {
  const state = useCalls();
  if (!state?.homeScreen || !state.shouldAsk) return null;
  return (
    <Card as="section" aria-labelledby="calls-card-title" className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 id="calls-card-title" className="text-lg font-semibold text-ink">
          Should Pip call you?
        </h2>
        <p className="mt-1 text-sm text-soft">A short message on days you haven&apos;t studied yet.</p>
      </div>
      <Button href="/calls?next=/learn" className="shrink-0">
        Pick a time
      </Button>
    </Card>
  );
}
