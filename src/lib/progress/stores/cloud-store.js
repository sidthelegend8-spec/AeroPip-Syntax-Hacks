import { draftSchema, eventSchema, profileSchema } from "../events";
import { createLocalStore, freshProfile, storageKeyFor } from "./local-store";
import { StoreError } from "./store-error";

// Progress of a signed-in learner. The account in the cloud holds the real copy. This browser keeps a second copy, so
// lessons work at once and offline, and a list of what the account doesn't have yet. Sending the same thing twice is
// safe: events count once by ID, and for settings and half-finished lessons the newest change wins.

const SYNC_KEY = "contrail.sync.v1";
const BATCH = 100; // events a request: small enough for the browser to finish sending while the page closes
const SOON = 2_000;
const LATER = 30_000;
const LONGEST_WAIT = 300_000;
const NEWS_AFTER = 60_000;

// `last` and `count` are how far this browser has read the account's events (null: never). The rest is unsent.
const NEVER_SYNCED = { last: null, count: 0, events: [], profileAt: null, drafts: {} };
const isWaiting = (sync) => sync.events.length > 0 || sync.profileAt !== null || Object.keys(sync.drafts).length > 0;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const valid = (schema, value) => schema.safeParse(value).data ?? null;

/** Calls back when the page is hidden or closed, and when it is shown again or back online. */
function watchBrowserPage({ onHide, onShow }) {
  const onChange = () => (document.visibilityState === "hidden" ? onHide() : onShow());
  document.addEventListener("visibilitychange", onChange);
  window.addEventListener("pagehide", onHide);
  window.addEventListener("online", onShow);
  return () => {
    document.removeEventListener("visibilitychange", onChange);
    window.removeEventListener("pagehide", onHide);
    window.removeEventListener("online", onShow);
  };
}

/**
 * @param {{
 *   storage: Storage, timeZone: string, namespace: string,
 *   api: (method: string, path: string, body: object | undefined, account: string) => Promise<{ status: number, body: any }>,
 *   onSignedOut: (account: string) => void, now?: () => Date, watchPage?: typeof watchBrowserPage,
 * }} deps `namespace` is "user:<account ID>". `api` resolves with status 0 when there is no connection.
 */
export function createCloudStore({ storage, timeZone, namespace, api, onSignedOut, now = () => new Date(), watchPage = watchBrowserPage }) {
  const local = createLocalStore({ storage, timeZone, namespace });
  const account = namespace.replace("user:", "");
  const ask = (method, path, body) => api(method, path, body, account);
  const syncKey = `${SYNC_KEY}:${namespace}`;
  const listeners = new Set();
  let stopped = false;
  let running = null;
  let timer = null; // { id, at }
  let wait = LATER;
  let lastSync = 0;

  const notify = () => listeners.forEach((listener) => listener());
  const stamp = () => now().toISOString();

  // Read from storage every time, because another tab may have changed it.
  function readSync() {
    try {
      return { ...NEVER_SYNCED, ...JSON.parse(storage.getItem(syncKey)) };
    } catch {
      return NEVER_SYNCED;
    }
  }
  const writeSync = (sync) => storage.setItem(syncKey, JSON.stringify(sync));

  function schedule(delay) {
    const at = now().getTime() + delay;
    if (stopped || (timer && timer.at <= at)) return;
    clearTimeout(timer?.id);
    timer = { at, id: setTimeout(sync, delay) };
  }

  /** Notes a change as unsent before saving it, so a crash between the two can't lose it. */
  function mark({ events = [], profileAt, drafts }) {
    const sync = readSync();
    writeSync({ ...sync, events: [...sync.events, ...events], profileAt: profileAt ?? sync.profileAt, drafts: { ...sync.drafts, ...drafts } });
  }

  function unsent(sync, doc) {
    const waiting = new Set(sync.events);
    const changes = { events: doc.events.filter((e) => waiting.has(e.id)).slice(0, BATCH) };
    changes.drafts = Object.entries(sync.drafts).slice(0, BATCH).map(([lessonId, at]) => ({ lessonId, at, draft: doc.drafts[lessonId] ?? null }));
    if (sync.profileAt) {
      const { learnerId: _, ...profile } = doc.profile;
      Object.assign(changes, { profile, profileAt: sync.profileAt });
    }
    return changes;
  }

  /** Combines the account's answer with this browser's copy, then crosses off what was sent. */
  function apply({ body, received, since, sent }) {
    const doc = local.refresh();
    const sync = readSync();
    const settled = new Set([...(body.full ? received.map((e) => e.id) : sent.events.map((e) => e.id)), ...(body.rejected ?? [])]);
    const here = new Set(doc.events.map((e) => e.id));
    const left = {
      events: sync.events.filter((id) => !settled.has(id) && here.has(id)),
      profileAt: sync.profileAt === sent.profileAt ? null : sync.profileAt,
      drafts: Object.fromEntries(Object.entries(sync.drafts).filter(([id, at]) => !sent.drafts.some((d) => d.lessonId === id && d.at === at))),
    };

    const waiting = new Set(left.events);
    const rejected = new Set(body.rejected);
    const events = new Map();
    // Read from the start, the account's list replaces this one, so a reset on another device arrives here too.
    for (const e of doc.events) if (waiting.has(e.id) || (since > 0 && !rejected.has(e.id))) events.set(e.id, e);
    for (const e of received) if (valid(eventSchema, e)) events.set(e.id, valid(eventSchema, e));

    const drafts = {};
    for (const [id, d] of Object.entries(body.drafts)) if (!(id in left.drafts) && valid(draftSchema, d)) drafts[id] = valid(draftSchema, d);
    for (const id of Object.keys(left.drafts)) if (doc.drafts[id]) drafts[id] = doc.drafts[id];

    let profile = doc.profile;
    if (!left.profileAt && body.profile) profile = valid(profileSchema, { ...body.profile, learnerId: namespace }) ?? profile;
    else if (!left.profileAt && (profile.onboarded || profile.displayName)) profile = freshProfile(timeZone, namespace);

    const next = { profile, events: [...events.values()].sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0)), drafts };
    const changed = next.events.length !== doc.events.length || received.length > sent.events.length || !same([next.profile, next.drafts], [doc.profile, doc.drafts]);
    if (changed) local.write(next);
    writeSync({ last: body.last, count: (since > 0 ? sync.count : 0) + received.length, ...left });
    if (changed || isWaiting(sync)) notify();
  }

  /** Brings both sides up to date. Resolves to true once the account has everything. */
  async function exchange() {
    let fromStart = readSync().last === null;
    for (;;) {
      const sync = readSync();
      const since = fromStart ? 0 : sync.last;
      const sent = isWaiting(sync) ? unsent(sync, local.refresh()) : { events: [], drafts: [] };
      let answer = isWaiting(sync) ? await ask("POST", "/api/progress", { since, ...sent }) : await ask("GET", `/api/progress?since=${since}`);
      const first = answer.body;
      const received = [...(first?.events ?? [])];
      while (!stopped && answer.status === 200 && answer.body.more) {
        answer = await ask("GET", `/api/progress?since=${answer.body.last}`);
        received.push(...(answer.body?.events ?? []));
      }
      if (stopped) return false;
      if (answer.status === 401) onSignedOut(account);
      if (answer.status !== 200) return false;
      // The account holds fewer events than this browser has read: it was reset elsewhere. Read it all again, once.
      if (since > 0 && sync.count + received.length !== answer.body.total) {
        fromStart = true;
        continue;
      }
      apply({ body: { ...answer.body, full: first.full, rejected: first.rejected }, received, since, sent });
      fromStart = false;
      if (first.full) return false;
      if (!isWaiting(readSync())) return true;
    }
  }

  function sync() {
    clearTimeout(timer?.id);
    timer = null;
    running ??= exchange()
      .catch((error) => {
        console.error(error);
        return false;
      })
      .then((done) => {
        running = null;
        lastSync = now().getTime();
        if (done) wait = LATER;
        else if (isWaiting(readSync())) {
          schedule(wait);
          wait = Math.min(wait * 2, LONGEST_WAIT);
        }
        return done;
      });
    return running;
  }

  const unwatch = watchPage({
    onHide: () => !stopped && isWaiting(readSync()) && sync(),
    onShow: () => !stopped && (isWaiting(readSync()) || now().getTime() - lastSync >= NEWS_AFTER) && sync(),
  });
  function stop() {
    stopped = true;
    clearTimeout(timer?.id);
    unwatch();
  }

  return {
    mode: "account",

    /** This browser's copy at once if it has one. A browser new to the account waits for the account's. */
    async load() {
      const { recovered, droppedEvents } = local.refresh();
      const sync_ = readSync();
      if (recovered || droppedEvents) writeSync({ ...sync_, last: null, count: 0 });
      if (readSync().last !== null) schedule(0);
      else if (!(await sync()) && readSync().last === null) {
        throw new StoreError("network", "We couldn't reach your account. Check your connection and try again.");
      }
      return local.refresh();
    },
    refresh: local.refresh,
    async appendEvents(events) {
      mark({ events: events.map((e) => e.id) });
      await local.appendEvents(events);
      schedule(events.some((e) => e.type !== "answer.recorded") ? SOON : LATER);
    },
    async saveProfile(profile) {
      mark({ profileAt: stamp() });
      await local.saveProfile(profile);
      schedule(SOON);
    },
    async saveDraft(lessonId, draft) {
      mark({ drafts: { [lessonId]: stamp() } });
      await local.saveDraft(lessonId, draft);
      schedule(LATER);
    },
    /** Saves a combined copy (guest progress moving in) and sends only what is new in it. */
    async replaceAll(next) {
      const doc = local.refresh();
      const known = new Set(doc.events.map((e) => e.id));
      const at = stamp();
      mark({
        events: next.events.filter((e) => !known.has(e.id)).map((e) => e.id),
        profileAt: same(next.profile, doc.profile) ? undefined : at,
        drafts: Object.fromEntries(Object.keys(next.drafts).filter((id) => !same(next.drafts[id], doc.drafts[id])).map((id) => [id, at])),
      });
      await local.replaceAll(next);
      schedule(SOON);
    },
    /** Deletes the progress in the account, then here. Fails, changing nothing, when the account can't be reached. */
    async reset() {
      await running;
      const { status } = await ask("DELETE", "/api/progress");
      if (status === 401) onSignedOut(account);
      if (status !== 204) throw new StoreError("network", "Your account couldn't be reached.");
      const fresh = await local.reset();
      writeSync({ ...NEVER_SYNCED, last: 0 });
      return fresh;
    },
    exportData: local.exportData,
    /** Calls back when the progress here changes, or once waiting changes have reached the account. */
    subscribe(onChange) {
      listeners.add(onChange);
      const unsubscribe = local.subscribe(onChange); // changes made in another tab
      return () => {
        listeners.delete(onChange);
        unsubscribe();
      };
    },
    /** True while something here hasn't reached the account. */
    waiting: () => isWaiting(readSync()),
    /** Sends everything now. Resolves to true if the account has it all. */
    async flush() {
      await running;
      return sync();
    },
    stop,
    /** Forgets what is unsent, for when the account itself is deleted. */
    discard() {
      writeSync(NEVER_SYNCED);
    },
    /**
     * For when the learner signs out. Removes the copy on this device ("cleared"), unless something in it hasn't
     * reached the account yet ("kept": it is sent at the next sign-in here).
     */
    leave() {
      stop();
      if (isWaiting(readSync())) return "kept";
      const copy = storageKeyFor(namespace);
      const keys = Array.from({ length: storage.length }, (_, i) => storage.key(i));
      for (const key of keys) if (key === copy || key === syncKey || key?.startsWith(`${copy}.backup-`)) storage.removeItem(key);
      return "cleared";
    },
  };
}
