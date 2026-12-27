"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { authClient, useAuth } from "@/components/auth/useAuth";
import { learnerFromProfile } from "@/lib/auth/learner";
import { GUEST_KEY, createProgressClient } from "@/lib/progress/client";
import { browserTimeZone } from "@/lib/progress/dates";
import { deriveProgress } from "@/lib/progress/derive";
import { openStore } from "@/lib/progress/stores";

const ProgressContext = createContext(null);

// One client per tab holds the learner's progress. Next.js keeps recently visited routes mounted but
// hidden; a context update sent into a hidden route is not re-rendered when that route is shown again.
// So every consumer subscribes to the client itself (useProgress below): useSyncExternalStore re-checks
// the snapshot when a hidden route becomes visible, and the page always shows current progress.
const client = createProgressClient({ open: (learner) => openStore({ ...learner, onSignedOut: authClient.sessionEnded }) });

export function ProgressProvider({ catalog, children }) {
  const auth = useAuth();
  const userId = auth.user?.id ?? null;
  const firstName = auth.user?.firstName ?? null;

  // Progress belongs to whoever is signed in on this device, or to the guest.
  useEffect(() => {
    if (auth.status === "loading") return;
    client.setLearner({
      key: auth.status === "signed-in" && userId ? `user:${userId}` : GUEST_KEY,
      timeZone: browserTimeZone(),
      displayName: firstName,
    });
  }, [auth.status, userId, firstName]);

  const value = useMemo(() => ({ catalog, actions: client.actions(catalog) }), [catalog]);
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

// Derived progress is shared between consumers rendering the same state.
let cache = { data: null, today: null, catalog: null, progress: null };
function derivedProgress(state, catalog) {
  const { data, today } = state;
  if (!data.profile || !today) return null;
  if (cache.data !== data || cache.today !== today || cache.catalog !== catalog) {
    cache = { data, today, catalog, progress: deriveProgress({ events: data.events, profile: data.profile, today, catalog }) };
  }
  return cache.progress;
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (!context) throw new Error("useProgress must be used inside <ProgressProvider>");
  const state = useSyncExternalStore(client.subscribe, client.getState, client.getServerState);
  const { profile, drafts, events } = state.data;
  return {
    status: state.status,
    loadError: state.loadError,
    saveError: state.saveError,
    notice: state.notice,
    mode: state.mode,
    waiting: state.waiting,
    today: state.today,
    learnerKey: state.learnerKey,
    timeZone: state.timeZone,
    catalog: context.catalog,
    profile,
    drafts,
    events,
    learner: profile ? learnerFromProfile(profile, state.mode) : null,
    progress: derivedProgress(state, context.catalog),
    actions: context.actions,
    retryLoad: client.retryLoad,
  };
}
