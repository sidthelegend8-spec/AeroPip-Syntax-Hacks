"use client";

import { CrashScreen } from "@/components/problems/CrashScreen";

// Inside the app the menu stays, so one broken page never takes the others with it.
export default function ShellError({ error, retry }) {
  return <CrashScreen as="div" error={error} retry={retry} />;
}
