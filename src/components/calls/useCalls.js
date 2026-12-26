"use client";

import { useMemo, useSyncExternalStore } from "react";
import { api } from "@/lib/api";
import { createCalls } from "@/lib/calls/browser";

// One per tab. `globalThis` is the window here, and is not touched on the server.
export const calls = createCalls({ sender: process.env.NEXT_PUBLIC_CALLS_SENDER ?? "", browser: globalThis, api });

if (typeof window !== "undefined") {
  window.addEventListener("storage", calls.refresh);
  document.addEventListener("visibilitychange", calls.refresh); // back from the browser's own settings, perhaps
}

const snapshot = () => JSON.stringify(calls.getState());

/** What this browser can do and has chosen, or null until the page runs in one. See `getState` in lib/calls/browser. */
export function useCalls() {
  const text = useSyncExternalStore(calls.subscribe, snapshot, () => null);
  return useMemo(() => (text ? JSON.parse(text) : null), [text]);
}
