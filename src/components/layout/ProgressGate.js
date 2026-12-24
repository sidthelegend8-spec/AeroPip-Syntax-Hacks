"use client";

import { usePathname } from "next/navigation";
import { CircleAlert, RefreshCw, X } from "@/components/icons";
import { useAuth } from "@/components/auth/useAuth";
import { useProgress } from "@/components/providers/ProgressProvider";
import { Button } from "@/components/ui/Button";
import { PERSISTENCE_COPY } from "@/lib/progress/stores";
import { ProblemScreen } from "@/components/problems/ProblemScreen";
import { StalledScene } from "@/components/problems/scenes";

/** Shows loading and error states for the progress store, plus persistence notices. */
export function ProgressGate({ children, fallback }) {
  const { status, loadError, retryLoad, notice, mode, actions } = useProgress();

  const ended = useAuth().ended && (notice === "signed-out" || notice === "signed-out-unsent");

  if (status === "loading") return fallback ?? <PageSkeleton />;

  if (status === "error") {
    return (
      <ProblemScreen
        as="div"
        role="alert"
        scene={<StalledScene />}
        title="We couldn't load your progress"
        actions={
          <Button size="lg" onClick={retryLoad}>
            <RefreshCw aria-hidden="true" className="h-5 w-5" /> Try again
          </Button>
        }
      >
        <p>{loadError}</p>
      </ProblemScreen>
    );
  }

  return (
    <>
      {(mode === "memory" || notice) && (
        <div className="mx-auto mt-4 flex max-w-5xl flex-col gap-2 px-4 sm:px-6">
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
          {ended && <SignInEnded unsent={notice === "signed-out-unsent"} onDismiss={actions.dismissNotice} />}
          {!ended && notice === "signed-out" && (
            <Banner tone="info" onDismiss={actions.dismissNotice}>
              You&apos;re signed out. Your progress is saved in your account, and the copy on this device was removed.
            </Banner>
          )}
          {!ended && notice === "signed-out-unsent" && (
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

/** The account's sign-in ran out by itself, so the way back in is right here. */
function SignInEnded({ unsent, onDismiss }) {
  const auth = useAuth();
  const pathname = usePathname();
  return (
    <Banner tone="amber" onDismiss={onDismiss}>
      Your sign-in has ended. Sign in again to keep saving to your account.{unsent && " Your latest progress is still on this device and is sent when you do."}
      {auth.canSignIn && (
        <button
          type="button"
          onClick={() => !auth.busy && auth.signInWithGoogle({ next: pathname })}
          aria-disabled={auth.busy || undefined}
          className="-mx-2 -mb-2 mt-1 block min-h-11 rounded-button px-2 font-semibold text-link hover:bg-shape"
        >
          Sign in again
        </button>
      )}
    </Banner>
  );
}

function Banner({ tone, children, onDismiss }) {
  const styles = {
    alert: "bg-bad-bg text-ink ring-bad/30",
    amber: "bg-warn-bg text-ink ring-warn/50",
    info: "bg-key text-ink ring-sign/50",
  }[tone];
  return (
    <div role="status" className={`flex items-start gap-3 rounded-control px-4 py-3 text-sm ring-1 ring-inset ${styles}`}>
      <CircleAlert aria-hidden="true" className={`mt-0.5 h-4 w-4 shrink-0 ${{ alert: "text-bad", amber: "text-warn", info: "text-link" }[tone]}`} />
      <div className="flex-1">{children}</div>
      {onDismiss && (
        <button type="button" onClick={onDismiss} className="-my-2.5 -mr-3 grid h-11 w-11 place-items-center rounded-button hover:bg-key" aria-label="Dismiss">
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-5xl animate-breathe px-4 py-8 sm:px-6" aria-busy="true" aria-label="Loading your progress">
      <div className="h-8 w-56 rounded-lg bg-shape" />
      <div className="mt-3 h-4 w-80 max-w-full rounded bg-key" />
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 rounded-card bg-card ring-1 ring-hair" />
        ))}
      </div>
      <div className="mt-6 h-96 rounded-card bg-card ring-1 ring-hair" />
    </div>
  );
}
