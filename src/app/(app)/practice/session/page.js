import { Suspense } from "react";
import { PracticeSession, SessionSkeleton } from "@/components/practice/PracticeSession";
import { getQuestionPool } from "@/content";

export const metadata = { title: "Practice session" };

// Renders from progress stored in the browser after a static skeleton; see the (app) layout.
export const instant = false;

export default function PracticeSessionPage() {
  // The mode comes from the URL, read on the client inside Suspense so the shell stays static.
  return (
    <Suspense fallback={<SessionSkeleton />}>
      <PracticeSession pool={getQuestionPool()} />
    </Suspense>
  );
}
