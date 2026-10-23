"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { learnerFromProfile } from "@/lib/auth/learner";
import { browserTimeZone, dayKey } from "@/lib/progress/dates";
import { deriveProgress } from "@/lib/progress/derive";
import { buildAnswerEvent, buildLessonCompletedEvent, buildPracticeCompletedEvent } from "@/lib/progress/record";
import { openStore } from "@/lib/progress/stores";

const ProgressContext = createContext(null);

const SAVE_ERRORS = {
  "storage-full": "Your browser storage is full, so recent progress could not be saved.",
  default: "Recent progress could not be saved. Check your connection or browser settings and try again.",
};

/** Today's day key. It is set when progress loads (never during prerender) and kept current. */
function useTodayKey(timeZone) {
  const [today, setToday] = useState(null);
  useEffect(() => {
    const id = setInterval(() => setToday(dayKey(new Date(), timeZone)), 60_000);
    return () => clearInterval(id);
  }, [timeZone]);
  return [today, setToday];
}

export function ProgressProvider({ catalog, children }) {
  const [timeZone] = useState(browserTimeZone);
  const [today, setToday] = useTodayKey(timeZone);
  const [status, setStatus] = useState("loading");
  const [mode, setMode] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [saveError, setSaveError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [data, setData] = useState({ profile: null, events: [], drafts: {} });

  const storeRef = useRef(null);
  // Latest committed state, read by the stable action functions below.
  const latest = useRef({ data, catalog, timeZone });
  useLayoutEffect(() => {
    latest.current = { data, catalog, timeZone };
  });

  const apply = useCallback((next) => {
    const value = { profile: next.profile, events: next.events, drafts: next.drafts };
    latest.current = { ...latest.current, data: value };
    setData(value);
  }, []);

  const load = useCallback(async () => {
    setStatus("loading");
    setLoadError(null);
    try {
      const store = storeRef.current ?? (storeRef.current = await openStore({ timeZone }));
      const loaded = await store.load();
      setToday(dayKey(new Date(), timeZone));
      apply(loaded);
      setMode(store.mode);
      setNotice(loaded.recovered ? "recovered" : loaded.droppedEvents ? "dropped" : null);
      setStatus("ready");
    } catch (err) {
      setLoadError(err?.message || "Something went wrong while loading your progress.");
      setStatus("error");
    }
  }, [apply, setToday, timeZone]);

  useEffect(() => {
    // Loading from browser storage or the network is an external sync, so it runs in an effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  useEffect(() => {
    if (status !== "ready" || !storeRef.current?.subscribe) return undefined;
    return storeRef.current.subscribe(async () => apply(await storeRef.current.load()));
  }, [status, apply]);

  const actions = useMemo(() => {
    const persist = async (fn) => {
      try {
        await fn(storeRef.current);
        setSaveError(null);
      } catch (err) {
        setSaveError(SAVE_ERRORS[err?.code] ?? SAVE_ERRORS.default);
      }
    };
    const setLatestData = (updater) => {
      const next = updater(latest.current.data);
      latest.current = { ...latest.current, data: next };
      setData(next);
    };
    const appendEvent = (event) => {
      setLatestData((d) => ({ ...d, events: [...d.events, event] }));
      return persist((s) => s.appendEvents([event]));
    };
    const ctx = () => ({
      now: new Date(),
      timeZone: latest.current.timeZone,
      dailyGoal: latest.current.data.profile?.dailyGoal ?? 20,
    });
    const derive = (events, day) =>
      deriveProgress({ events, profile: latest.current.data.profile, today: day, catalog: latest.current.catalog });
    const withAchievementDiff = (before, event) => {
      const had = new Set(derive(before, event.day).achievements.filter((a) => a.unlockedAt).map((a) => a.id));
      const after = derive([...before, event], event.day);
      return {
        event,
        newAchievements: after.achievements.filter((a) => a.unlockedAt && !had.has(a.id)),
        progressAfter: after,
      };
    };
    const setDraft = (lessonId, draft) =>
      setLatestData((d) => {
        const drafts = { ...d.drafts };
        if (draft) drafts[lessonId] = draft;
        else delete drafts[lessonId];
        return { ...d, drafts };
      });

    return {
      recordAnswer(input) {
        return appendEvent(buildAnswerEvent(input, ctx()));
      },
      async completeLesson(input) {
        const before = latest.current.data.events;
        const event = buildLessonCompletedEvent(before, input, ctx());
        const result = withAchievementDiff(before, event);
        await appendEvent(event);
        setDraft(input.lessonId, null);
        await persist((s) => s.saveDraft(input.lessonId, null));
        return result;
      },
      async completePractice(input) {
        const before = latest.current.data.events;
        const event = buildPracticeCompletedEvent(before, input, ctx());
        const result = withAchievementDiff(before, event);
        await appendEvent(event);
        return result;
      },
      saveDraft(lessonId, draft) {
        setDraft(lessonId, draft);
        return persist((s) => s.saveDraft(lessonId, draft));
      },
      async updateProfile(patch) {
        const profile = { ...latest.current.data.profile, ...patch };
        setLatestData((d) => ({ ...d, profile }));
        await persist((s) => s.saveProfile(profile));
      },
      async reset() {
        apply(await storeRef.current.reset());
        setNotice(null);
      },
      exportData() {
        const { profile, events, drafts } = latest.current.data;
        return {
          app: "Contrail",
          exportedAt: new Date().toISOString(),
          storage: storeRef.current?.mode,
          profile,
          events,
          drafts,
        };
      },
      dismissNotice() {
        setNotice(null);
      },
      clearSaveError() {
        setSaveError(null);
      },
    };
  }, [apply]);

  const progress = useMemo(
    () => (data.profile && today ? deriveProgress({ events: data.events, profile: data.profile, today, catalog }) : null),
    [data.events, data.profile, today, catalog],
  );

  const value = {
    status,
    loadError,
    saveError,
    notice,
    mode,
    today,
    timeZone,
    catalog,
    profile: data.profile,
    drafts: data.drafts,
    learner: data.profile ? learnerFromProfile(data.profile, mode) : null,
    progress,
    actions,
    retryLoad: load,
  };

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const value = useContext(ProgressContext);
  if (!value) throw new Error("useProgress must be used inside <ProgressProvider>");
  return value;
}
