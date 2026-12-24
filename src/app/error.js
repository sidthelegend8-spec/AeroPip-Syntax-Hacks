"use client";

import { CrashScreen } from "@/components/problems/CrashScreen";

export default function PageError({ error, retry }) {
  return <CrashScreen error={error} retry={retry} />;
}
