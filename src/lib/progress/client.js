import { dayKey } from "./dates";
import { deriveProgress } from "./derive";
import { buildAnswerEvent, buildLessonCompletedEvent, buildPracticeCompletedEvent } from "./record";

// One progress state per browser tab, shared by every React tree that shows progress.
// Next.js keeps recently visited routes mounted (hidden) for instant back navigation, so several
// providers can exist at once; reading this external store through useSyncExternalStore means each
// of them always renders the latest progress.

const SAVE_ERRORS = {
  "storage-full": "Your browser storage is full, so recent progress could not be saved.",
  default: "Recent progress could not be saved. Check your connection or browser settings and try again.",
};

export const INITIAL_STATE = Object.freeze({
  status: "loading",
  mode: null,
  loadError: null,
  saveError: null,
  notice: null,
  timeZone: "UTC",
  today: null,
  data: Object.freeze({ profile: null, events: [], drafts: {} }),
});

/** @param {{ open: (opts: { timeZone: string }) => Promise<any>, now?: () => Date }} deps */
export function createProgressClient({ open, now = () => new Date() }) {
  let state = INITIAL_STATE;
  let store = null;
  let started = false;
  let clock = null;
  const listeners = new Set();

  const set = (patch) => {
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  };
  const setData = (updater) => set({ data: updater(state.data) });

  async function load() {
    set({ status: "loading", loadError: null });
    try {
      store = store ?? (await open({ timeZone: state.timeZone }));
      const loaded = await store.load();
      set({
        status: "ready",
        mode: store.mode,
        today: dayKey(now(), state.timeZone),
        notice: loaded.recovered ? "recovered" : loaded.droppedEvents ? "dropped" : null,
        data: { profile: loaded.profile, events: loaded.events, drafts: loaded.drafts },
      });
    } catch (err) {
      set({ status: "error", loadError: err?.message || "Something went wrong while loading your progress." });
    }
  }

  async function persist(fn) {
    try {
      await fn(store);
      if (state.saveError) set({ saveError: null });
    } catch (err) {
      set({ saveError: SAVE_ERRORS[err?.code] ?? SAVE_ERRORS.default });
    }
  }

  const ctx = () => ({ now: now(), timeZone: state.timeZone, dailyGoal: state.data.profile?.dailyGoal ?? 20 });

  function appendEvent(event) {
    setData((d) => ({ ...d, events: [...d.events, event] }));
    return persist((s) => s.appendEvents([event]));
  }

  function setDraft(lessonId, draft) {
    setData((d) => {
      const drafts = { ...d.drafts };
      if (draft) drafts[lessonId] = draft;
      else delete drafts[lessonId];
      return { ...d, drafts };
    });
  }

  function achievementDiff(catalog, before, event) {
    const derive = (events) => deriveProgress({ events, profile: state.data.profile, today: event.day, catalog });
    const had = new Set(derive(before).achievements.filter((a) => a.unlockedAt).map((a) => a.id));
    const after = derive([...before, event]);
    return { event, newAchievements: after.achievements.filter((a) => a.unlockedAt && !had.has(a.id)), progressAfter: after };
  }

  return {
    getState: () => state,
    getServerState: () => INITIAL_STATE,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    /** Start loading once per tab. Later calls are no-ops. */
    ensureLoaded({ timeZone }) {
      if (started) return;
      started = true;
      state = { ...state, timeZone };
      load().then(() => {
        store?.subscribe?.(() => load()); // another tab changed progress
        clock = setInterval(() => {
          const today = dayKey(now(), state.timeZone);
          if (today !== state.today) set({ today });
        }, 60_000);
      });
    },
    retryLoad: () => load(),
    stop() {
      if (clock) clearInterval(clock);
    },

    /** Actions bound to a catalog (needed to work out which achievements an activity unlocks). */
    actions(catalog) {
      return {
        recordAnswer(input) {
          return appendEvent(buildAnswerEvent(input, ctx()));
        },
        async completeLesson(input) {
          const before = state.data.events;
          const event = buildLessonCompletedEvent(before, input, ctx());
          const result = achievementDiff(catalog, before, event);
          await appendEvent(event);
          setDraft(input.lessonId, null);
          await persist((s) => s.saveDraft(input.lessonId, null));
          return result;
        },
        async completePractice(input) {
          const before = state.data.events;
          const event = buildPracticeCompletedEvent(before, input, ctx());
          const result = achievementDiff(catalog, before, event);
          await appendEvent(event);
          return result;
        },
        saveDraft(lessonId, draft) {
          setDraft(lessonId, draft);
          return persist((s) => s.saveDraft(lessonId, draft));
        },
        async updateProfile(patch) {
          const profile = { ...state.data.profile, ...patch };
          setData((d) => ({ ...d, profile }));
          await persist((s) => s.saveProfile(profile));
        },
        async reset() {
          const fresh = await store.reset();
          set({ notice: null, data: { profile: fresh.profile, events: fresh.events, drafts: fresh.drafts } });
        },
        exportData() {
          const { profile, events, drafts } = state.data;
          return { app: "Contrail", exportedAt: now().toISOString(), storage: store?.mode, profile, events, drafts };
        },
        dismissNotice() {
          set({ notice: null });
        },
        clearSaveError() {
          set({ saveError: null });
        },
      };
    },
  };
}
