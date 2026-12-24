"use client";

import { CircleAlert, RefreshCw, TriangleAlert, X } from "lucide-react";
import { useProgress } from "@/components/providers/ProgressProvider";
import { Button } from "@/components/ui/Button";
import { PERSISTENCE_COPY } from "@/lib/progress/stores";

/** Shows loading and error states for the progress store, plus persistence notices. */
export function ProgressGate({ children, fallback }) {
  const { status, loadError, retryLoad, saveError, notice, mode, actions } = useProgress();

  if (status === "loading") return fallback ?? <PageSkeleton />;

  if (status === "error") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <TriangleAlert aria-hidden="true" className="mx-auto h-10 w-10 text-alert" />
        <h1 className="mt-4 text-2xl font-semibold text-navy">We couldn&apos;t load your progress</h1>
        <p className="mt-2 text-ink-soft">{loadError}</p>
        <Button className="mt-6" onClick={retryLoad}>
          <RefreshCw aria-hidden="true" className="h-4 w-4" /> Try again
        </Button>
      </div>
    );
  }

  return (
    <>
      {(saveError || mode === "memory" || notice) && (
        <div className="mx-auto mt-4 flex max-w-5xl flex-col gap-2 px-4 sm:px-6">
          {saveError && (
            <Banner tone="alert" onDismiss={actions.clearSaveError}>
              {saveError}
            </Banner>
          )}
          {mode === "memory" && <Banner tone="alert">{PERSISTENCE_COPY.memory}</Banner>}
          {notice === "recovered" && (
            <Banner tone="amber" onDismiss={actions.dismissNotice}>
              Your saved progress could not be read, so we started a fresh profile. The unreadable data was kept as a backup in this browser.
            </Banner>
          )}
          {notice === "adopted" && (
            <Banner tone="info" onDismiss={actions.dismissNotice}>
              You&apos;re signed in. Everything you did as a guest on this device is now part of your account.
            </Banner>
          )}
          {notice === "signed-out" && (
            <Banner tone="info" onDismiss={actions.dismissNotice}>
              You&apos;re signed out. Your progress is saved in your account, and the copy on this device was removed.
            </Banner>
          )}
          {notice === "signed-out-unsent" && (
            <Banner tone="amber" onDismiss={actions.dismissNotice}>
              You&apos;re signed out, but your latest progress hadn&apos;t reached your account. It stays on this device and is sent the next time you sign in here.
            </Banner>
          )}
          {notice === "account-deleted" && (
            <Banner tone="info" onDismiss={actions.dismissNotice}>
              Your account and its progress were deleted. You can keep learning as a guest.
            </Banner>
          )}
          {notice === "dropped" && (
            <Banner tone="amber" onDismiss={actions.dismissNotice}>
              A few saved activity records were damaged and were skipped. Everything else loaded normally.
            </Banner>
          )}
        </div>
      )}
      {children}
    </>
  );
}

function Banner({ tone, children, onDismiss }) {
  const styles = {
    alert: "bg-alert-soft text-navy ring-alert/30",
    amber: "bg-amber-soft text-navy ring-amber/50",
    info: "bg-sky-soft text-navy ring-sky/50",
  }[tone];
  return (
    <div role="status" className={`flex items-start gap-3 rounded-control px-4 py-3 text-sm ring-1 ring-inset ${styles}`}>
      <CircleAlert aria-hidden="true" className={`mt-0.5 h-4 w-4 shrink-0 ${{ alert: "text-alert", amber: "text-amber-ink", info: "text-sky-ink" }[tone]}`} />
      <p className="flex-1">{children}</p>
      {onDismiss && (
        <button type="button" onClick={onDismiss} className="-m-1 grid h-8 w-8 place-items-center rounded-lg hover:bg-white/60" aria-label="Dismiss">
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse px-4 py-8 sm:px-6" aria-busy="true" aria-label="Loading your progress">
      <div className="h-8 w-56 rounded-lg bg-line" />
      <div className="mt-3 h-4 w-80 max-w-full rounded bg-mist" />
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 rounded-card bg-white ring-1 ring-line" />
        ))}
      </div>
      <div className="mt-6 h-96 rounded-card bg-white ring-1 ring-line" />
    </div>
  );
}
