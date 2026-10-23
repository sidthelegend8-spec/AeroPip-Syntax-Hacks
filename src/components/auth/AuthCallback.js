"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TriangleAlert } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { authClient } from "./useAuth";

/** Landing page for the redirect back from Google: finishes sign-in, then continues to the app. */
export function AuthCallback() {
  const router = useRouter();
  const started = useRef(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (started.current) return; // the code can only be exchanged once
    started.current = true;
    authClient.completeSignIn(window.location.href).then((result) => {
      if (result.ok) router.replace(result.next);
      else setError(result.error);
    });
  }, [router]);

  return (
    <main className="grid min-h-dvh flex-1 place-items-center bg-navy bg-graticule px-4 text-cloud">
      <div className="max-w-sm text-center" aria-live="polite">
        <LogoMark className="mx-auto h-12 w-12" />
        {error ? (
          <>
            <TriangleAlert aria-hidden="true" className="mx-auto mt-6 h-8 w-8 text-amber" />
            <h1 className="mt-3 text-2xl font-semibold">Sign-in didn&apos;t finish</h1>
            <p className="mt-2 text-cloud/75">{error}</p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/settings" className="inline-flex h-12 items-center justify-center rounded-control bg-sky px-5 font-display font-semibold text-navy">
                Try again from Settings
              </Link>
              <Link href="/learn" className="inline-flex h-12 items-center justify-center rounded-control px-5 font-display font-semibold text-cloud ring-1 ring-inset ring-white/25">
                Continue as guest
              </Link>
            </div>
          </>
        ) : (
          <>
            <span className="mx-auto mt-6 block h-8 w-8 animate-spin rounded-full border-[3px] border-white/20 border-t-sky motion-reduce:animate-none" aria-hidden="true" />
            <h1 className="mt-4 text-2xl font-semibold">Signing you in</h1>
            <p className="mt-2 text-cloud/75">One moment while we finish signing in with Google.</p>
          </>
        )}
      </div>
    </main>
  );
}
