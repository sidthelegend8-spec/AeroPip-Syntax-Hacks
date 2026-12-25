import { dayKey } from "./dates";
import { deriveProgress } from "./derive";
import { hasProgress, mergeGuestIntoAccount } from "./merge";
import { buildAnswerEvent, buildLessonCompletedEvent, buildPracticeCompletedEvent } from "./record";

// One progress state per browser tab, shared by every React tree that shows progress.
// Next.js keeps recently visited routes mounted (hidden) for instant back navigation, so several
// providers can exist at once; reading this external store through useSyncExternalStore means each
// of them always renders the latest progress.
//
// Each learner on a device has their own progress: the guest, and every Google account that signs in.

export const GUEST_KEY = "guest";

export const INITIAL_STATE = Object.freeze({
  status: "loading",
  learnerKey: null,
  mode: null,
  loadError: null,
  saveError: null, // "storage-full" or "write-failed" while something on screen isn't saved
  notice: null,
  waiting: false, // something here hasn't reached the learner's account yet
  timeZone: "UTC",
  today: null,
  data: Object.freeze({ profile: null, events: [], drafts: {} }),
});

/** @param {{ open: (opts: { timeZone: string, namespace: string | null }) => Promise<any>, now?: () => Date }} deps */
export function createProgressClient({ open, now = () => new Date() }) {
  let state = INITIAL_STATE;
  let store = null;
  let learner = null; // { key, timeZone, displayName }
  let generation = 0;
  let unsubscribeStore = () => {};
  let clock = null;
  let accountDeleted = false;
  let unsaved = []; // saves still to do, oldest first
  let saving = null;
  const listeners = new Set();

  const set = (patch) => {
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  };
  const setData = (updater) => set({ data: updater(state.data) });
  const namespaceOf = (key) => (key === GUEST_KEY ? null : key);

  /** Move any guest progress on this device into the account's store. Returns true if it did. */
  async function adoptGuestProgress(accountStore, timeZone) {
    if (typeof accountStore.replaceAll !== "function") return false;
    const guestStore = await open({ timeZone, namespace: null });
    if (!hasProgress(await guestStore.load())) return false;
    const account = await accountStore.load();
    const guest = await guestStore.load(); // again: another tab may have saved something while the account loaded
    await accountStore.replaceAll(mergeGuestIntoAccount(account, guest));
    await guestStore.reset();
    return true;
  }

  async function load({ previousKey = null } = {}) {
    const gen = ++generation;
    const { key, timeZone, displayName } = learner;
    unsaved = [];
    set({ status: "loading", loadError: null, saveError: null, learnerKey: key, timeZone, waiting: false });
    let next = null;
    try {
      unsubscribeStore();
      unsubscribeStore = () => {};
      const left = store?.leave?.();
      store = null;
      next = await open({ timeZone, namespace: namespaceOf(key) });
      let notice = null;
      if (key !== GUEST_KEY && (await adoptGuestProgress(next, timeZone))) notice = "adopted";
      if (key === GUEST_KEY && previousKey && previousKey !== GUEST_KEY) {
        notice = accountDeleted ? "account-deleted" : left === "kept" ? "signed-out-unsent" : "signed-out";
      }
      accountDeleted = false;
      let loaded = await next.load();
      if (key !== GUEST_KEY && displayName && !loaded.profile.displayName) {
        await next.saveProfile({ ...loaded.profile, displayName });
        loaded = await next.load();
      }
      if (gen !== generation) return void next.leave?.(); // a newer learner switch replaced this one
      store = next;
      unsubscribeStore = next.subscribe?.(() => reload()) ?? (() => {});
      set({
        status: "ready",
        mode: next.mode,
        waiting: next.waiting?.() ?? false,
        today: dayKey(now(), timeZone),
        notice: notice ?? (loaded.recovered ? "recovered" : loaded.droppedEvents ? "dropped" : null),
        data: { profile: loaded.profile, events: loaded.events, drafts: loaded.drafts },
      });
    } catch (err) {
      if (gen !== generation) return void next?.leave?.();
      next?.stop?.();
      set({ status: "error", loadError: err?.message || "Something went wrong while loading your progress." });
    }
  }

  /** Re-read the current learner (after a change in another tab or on another device). */
  function reload() {
    if (!store) return;
    const { profile, events, drafts } = store.refresh();
    set({ data: { profile, events, drafts }, waiting: store.waiting?.() ?? false });
  }

  /** Saves in order. What fails stays in line and goes first next time, so a full browser never loses an answer. */
  function persist(...saves) {
    const target = store;
    unsaved.push(...saves.map((save) => () => save(target)));
    saving ??= saveAll().finally(() => {
      saving = null;
    });
    return saving;
  }

  async function saveAll() {
    const failed = [];
    let saveError = null;
    while (unsaved.length > 0) {
      const save = unsaved.shift();
      try {
        await save();
      } catch (err) {
        failed.push(save);
        saveError = err?.code === "storage-full" ? "storage-full" : "write-failed";
        if (err?.code) break; // the browser refused, so it would refuse the next one too
      }
    }
    unsaved = [...failed, ...unsaved];
    const waiting = store?.waiting?.() ?? false;
    if (state.saveError !== saveError || state.waiting !== waiting) set({ saveError, waiting });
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

    /**
     * Show progress for this learner: { key: "guest" | "user:<id>", timeZone, displayName? }.
     * Calling it again with the same learner does nothing.
     */
    setLearner(next) {
      if (learner && learner.key === next.key) return;
      const previousKey = learner?.key ?? null;
      learner = next;
      load({ previousKey });
      clock ??= setInterval(() => {
        const today = dayKey(now(), state.timeZone);
        if (today !== state.today) set({ today });
      }, 60_000);
    },
    retryLoad: () => (learner ? load() : Promise.resolve()),
    stop() {
      if (clock) clearInterval(clock);
      clock = null;
      unsubscribeStore();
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
        /** Resolves to false, with nothing changed, if a signed-in learner's account can't be reached. */
        async reset() {
          try {
            const { profile, events, drafts } = await store.reset();
            unsaved = [];
            set({ notice: null, saveError: null, waiting: false, data: { profile, events, drafts } });
            return true;
          } catch {
            return false;
          }
        },
        /** Sends everything to the account now, before signing out. Resolves to true if it all arrived. */
        async sendNow() {
          return (await store?.flush?.()) ?? true;
        },
        /** The account was deleted: whatever hasn't been sent has nowhere to go. */
        accountDeleted() {
          accountDeleted = true;
          store?.discard?.();
        },
        exportData() {
          const { profile, events, drafts } = state.data;
          return { app: "PilotPip", exportedAt: now().toISOString(), storage: store?.mode, profile, events, drafts };
        },
        dismissNotice() {
          set({ notice: null });
        },
        retrySave: () => persist(),
      };
    },
  };
}
