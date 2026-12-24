"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LoadingScreen } from "@/components/problems/LoadingScreen";
import { ProblemScreen } from "@/components/problems/ProblemScreen";
import { StalledScene } from "@/components/problems/scenes";
import { Button } from "@/components/ui/Button";
import { authClient, useAuth } from "./useAuth";

/** Where our server sends the learner after Google (see finishGoogle): shows who is signed in, then continues. */
export function AuthCallback() {
  const router = useRouter();
  const auth = useAuth();
  const started = useRef(false);
  const [failed, setFailed] = useState(null);

  useEffect(() => {
    if (started.current) return; // once is enough
    started.current = true;
    authClient.completeSignIn(window.location.href).then((result) => {
      if (result.ok) router.replace(result.next);
      else setFailed(result.error);
    });
  }, [router]);

  if (!failed) return <LoadingScreen title="Signing you in" />;
  return (
    <ProblemScreen
      role="alert"
      scene={<StalledScene />}
      title="Sign-in didn't finish"
      actions={
        <>
          <Button size="lg" status={auth.busy ? "working" : undefined} labels={["Opening Google"]} onClick={() => auth.signInWithGoogle({ next: "/learn" })}>
            Try again
          </Button>
          <Button size="lg" variant="secondary" href="/learn">
            Keep going as a guest
          </Button>
        </>
      }
    >
      <p>{auth.error ?? failed} Nothing was lost.</p>
    </ProblemScreen>
  );
}
