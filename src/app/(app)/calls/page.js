import { Suspense } from "react";
import { AskForCalls } from "@/components/calls/AskForCalls";
import { SessionSkeleton } from "@/components/practice/PracticeSession";

export const metadata = { title: "Pip calls" };

// What to ask depends on the browser, after a static skeleton; see the (app) layout.
export const instant = false;

export default function CallsPage() {
  // Where to go afterwards comes from the URL, read on the client inside Suspense so the shell stays static.
  return (
    <Suspense fallback={<SessionSkeleton />}>
      <AskForCalls />
    </Suspense>
  );
}
