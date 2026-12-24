"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CloudCheck, CloudUpload, LayoutDashboard, LogOut, Settings } from "lucide-react";
import { useProgress } from "@/components/providers/ProgressProvider";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { useAuth } from "./useAuth";

/** Google's "G" mark, in the colors Google's sign-in branding guidelines require. */
export function GoogleMark({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

export function Avatar({ user, size = 36 }) {
  const [failed, setFailed] = useState(false);
  const initials = (user?.name ?? "?")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
  return (
    <span className="relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-sky font-display font-bold text-navy" style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden="true">
      {initials}
      {user?.avatarUrl && !failed && (
        // Google profile photos come from Google's CDN; a plain img avoids configuring an image proxy.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.avatarUrl} alt="" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover" onError={() => setFailed(true)} />
      )}
    </span>
  );
}

/** Starts Google sign-in, with who it is for. Renders nothing unless sign-in is switched on and the learner is signed out. */
export function GoogleSignInButton({ next, label = "Sign in with Google", block = false, size = "md", dark = false, className = "" }) {
  const auth = useAuth();
  const pathname = usePathname();
  if (!auth.canSignIn) return null;
  return (
    <div className={block ? "w-full" : ""}>
      <Button
        variant="secondary"
        size={size}
        block={block}
        disabled={auth.busy}
        onClick={() => auth.signInWithGoogle({ next: next ?? pathname })}
        className={`!normal-case !tracking-normal ${className}`}
      >
        <GoogleMark className="h-5 w-5" />
        {auth.busy ? "Opening Google..." : label}
      </Button>
      <p className={`mt-2 text-xs ${dark ? "text-cloud/60" : "text-ink-muted"}`}>
        For ages 13 and older.{" "}
        <Link href="/privacy" className="underline underline-offset-2">
          Privacy Policy
        </Link>
      </p>
      <Problem dark={dark} />
    </div>
  );
}

function Problem({ dark = false }) {
  const { error } = useAuth();
  if (!error) return null;
  return (
    <p role="alert" className={`mt-2 text-sm ${dark ? "text-amber" : "text-alert"}`}>
      {error}
    </p>
  );
}

/** The sign-in window behind the small header buttons. */
function SignInDialog({ open, onClose, next }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      sheet
      title="Sign in"
      description="Save your progress to your Google account and pick it up on any device. What you've done as a guest here comes with you. You can also keep learning without an account."
      actions={
        <Button variant="ghost" onClick={onClose}>
          Not now
        </Button>
      }
    >
      <div className="mt-5">
        <GoogleSignInButton block next={next} />
      </div>
    </Dialog>
  );
}

/** Sends the latest progress to the account, then signs out. */
function useSignOut() {
  const auth = useAuth();
  const { actions } = useProgress();
  const [leaving, setLeaving] = useState(false);
  return {
    leaving: leaving || auth.busy,
    async signOut() {
      setLeaving(true);
      await actions.sendNow();
      const done = await auth.signOut();
      setLeaving(false);
      return done;
    },
  };
}

/** Account block at the bottom of the desktop sidebar. */
export function AccountPanel() {
  const auth = useAuth();
  const { leaving, signOut } = useSignOut();
  if (auth.status === "signed-in") {
    return (
      <div className="rounded-card bg-white/5 p-4 ring-1 ring-inset ring-white/10">
        <div className="flex items-center gap-3">
          <Avatar user={auth.user} />
          <div className="min-w-0">
            <p className="truncate font-display font-semibold text-cloud">{auth.user.name}</p>
            {auth.user.email && <p className="truncate text-xs text-cloud/60">{auth.user.email}</p>}
          </div>
        </div>
        <button
          type="button"
          onClick={signOut}
          disabled={leaving}
          className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-control font-display text-sm font-semibold text-cloud/85 ring-1 ring-inset ring-white/15 hover:bg-white/8 hover:text-cloud disabled:opacity-50"
        >
          <LogOut aria-hidden="true" className="h-4 w-4" /> {leaving ? "Signing out..." : "Sign out"}
        </button>
        <Problem dark />
      </div>
    );
  }
  if (!auth.canSignIn) return null;
  return (
    <div className="rounded-card bg-white/5 p-4 ring-1 ring-inset ring-white/10">
      <p className="text-sm text-cloud/75">Sign in to save your progress and use it on any device.</p>
      <div className="mt-3">
        <GoogleSignInButton block size="sm" dark />
      </div>
    </div>
  );
}

/** Compact account control for the mobile app header. */
export function AccountButton() {
  const auth = useAuth();
  const { leaving, signOut } = useSignOut();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close the menu when its page is hidden (Next.js keeps visited pages mounted).
  useLayoutEffect(() => () => setOpen(false), []);
  useEffect(() => {
    if (!open || auth.status !== "signed-in") return undefined;
    const onDown = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, auth.status]);

  if (auth.status === "signed-in") {
    return (
      <div ref={ref} className="relative">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="account-menu"
          aria-label={`Account: ${auth.user.name}`}
          onClick={() => setOpen((o) => !o)}
          className="grid h-10 w-10 place-items-center rounded-full ring-2 ring-transparent hover:ring-sky"
        >
          <Avatar user={auth.user} size={34} />
        </button>
        {open && (
          <div id="account-menu" className="absolute right-0 top-12 z-40 w-64 rounded-card border border-line bg-white p-2 shadow-lift">
            <div className="px-3 py-2">
              <p className="truncate font-display font-semibold text-navy">{auth.user.name}</p>
              {auth.user.email && <p className="truncate text-xs text-ink-soft">{auth.user.email}</p>}
            </div>
            <Link href="/settings" onClick={() => setOpen(false)} className="flex h-11 items-center gap-2 rounded-lg px-3 text-navy hover:bg-mist">
              <Settings aria-hidden="true" className="h-4 w-4" /> Settings
            </Link>
            <button
              type="button"
              onClick={async () => {
                if (await signOut()) setOpen(false);
              }}
              disabled={leaving}
              className="flex h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-navy hover:bg-mist disabled:opacity-50"
            >
              <LogOut aria-hidden="true" className="h-4 w-4" /> {leaving ? "Signing out..." : "Sign out"}
            </button>
            <div className="px-3">
              <Problem />
            </div>
          </div>
        )}
      </div>
    );
  }
  if (!auth.canSignIn) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label="Sign in with Google"
        className="grid h-10 w-10 place-items-center rounded-full bg-white ring-1 ring-inset ring-line-strong hover:bg-mist"
      >
        <GoogleMark className="h-5 w-5" />
      </button>
      <SignInDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}

/** Account section on the settings page. */
export function AccountCard() {
  const auth = useAuth();
  const { waiting } = useProgress();
  const { leaving, signOut } = useSignOut();
  if (auth.status === "loading") return null;
  if (auth.status === "signed-in") {
    const Status = waiting ? CloudUpload : CloudCheck;
    return (
      <>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar user={auth.user} size={44} />
            <div className="min-w-0">
              <p className="wrap-anywhere font-display text-lg font-semibold text-navy">{auth.user.name}</p>
              {auth.user.email && <p className="wrap-anywhere text-sm text-ink-soft">Signed in with Google as {auth.user.email}</p>}
            </div>
          </div>
          <Button variant="secondary" onClick={signOut} disabled={leaving} className="shrink-0">
            <LogOut aria-hidden="true" className="h-4 w-4" /> {leaving ? "Signing out..." : "Sign out"}
          </Button>
        </div>
        <Problem />
        <div className="mt-4 flex flex-col gap-2 border-t border-line pt-3 sm:flex-row sm:items-center sm:justify-between">
          <p role="status" className="flex items-center gap-2 text-sm text-ink-soft">
            <Status aria-hidden="true" className={`h-4 w-4 shrink-0 ${waiting ? "text-amber-ink" : "text-success"}`} />
            {waiting ? "Waiting to save your latest progress" : "Saved to your account"}
          </p>
          <DeleteAccount />
        </div>
      </>
    );
  }
  if (!auth.canSignIn) return <p className="text-sm text-ink-soft">You&apos;re learning as a guest. No account or email is needed.</p>;
  return (
    <div className="grid gap-3">
      <p className="text-sm text-ink-soft">
        You&apos;re learning as a guest. Sign in with Google to save your progress and use it on any device. What you&apos;ve done as a guest comes with you.
      </p>
      <GoogleSignInButton />
    </div>
  );
}

function DeleteAccount() {
  const auth = useAuth();
  const { actions } = useProgress();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => {
          auth.clearError();
          setOpen(true);
        }}
        className="inline-flex h-11 items-center self-start rounded-lg font-display text-sm font-semibold text-alert underline underline-offset-4 sm:self-auto"
      >
        Delete my account
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Delete your account?"
        description="This deletes your PilotPip account and everything in it, on every device: XP, streaks, lesson history, achievements and settings. It can't be undone. To keep a copy, cancel and use Download my progress first."
        actions={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" disabled={auth.busy} onClick={() => auth.deleteAccount(actions.accountDeleted)}>
              {auth.busy ? "Deleting..." : "Delete account"}
            </Button>
          </>
        }
      >
        <Problem />
      </Dialog>
    </>
  );
}

/** Account control for the public site header. */
export function SiteAccountButton({ onNavigate, block = false }) {
  const auth = useAuth();
  const [open, setOpen] = useState(false);
  if (auth.status === "signed-in") {
    return (
      <Link
        href="/learn"
        onClick={onNavigate}
        className={`inline-flex h-10 items-center gap-2 rounded-full pl-1 pr-4 font-display text-sm font-semibold text-cloud ring-1 ring-inset ring-white/20 hover:bg-white/8 ${block ? "w-full" : ""}`}
      >
        <Avatar user={auth.user} size={32} />
        <LayoutDashboard aria-hidden="true" className="h-4 w-4" /> Dashboard
      </Link>
    );
  }
  if (!auth.canSignIn) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={`inline-flex h-10 items-center justify-center gap-2 rounded-[0.75rem] px-4 font-display text-sm font-semibold text-cloud ring-1 ring-inset ring-white/20 hover:bg-white/8 ${block ? "w-full" : ""}`}
      >
        <span className="grid h-6 w-6 place-items-center rounded-full bg-white">
          <GoogleMark className="h-4 w-4" />
        </span>
        Sign in
      </button>
      <SignInDialog open={open} onClose={() => setOpen(false)} next="/learn" />
    </>
  );
}
