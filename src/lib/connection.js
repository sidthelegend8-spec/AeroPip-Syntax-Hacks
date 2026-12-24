// Is the browser online? `navigator.onLine` can say yes without a working connection, but its no is always right,
// so the strip never cries wolf.

const BACK_ONLINE_MS = 4000;

export const CONNECTION_TEXT = {
  offline: "You're offline. Keep going, your answers are saved on this device.",
  sending: "Back online. Sending your progress to your account.",
  guest: "Back online. Your progress is saved on this device.",
  account: "Back online. Your progress is up to date.",
};

export function createConnection({ page, online, later = setTimeout, cancel = clearTimeout }) {
  let state = "online"; // "online" | "offline" | "back"
  let timer = null;
  const listeners = new Set();
  const set = (next) => {
    state = next;
    listeners.forEach((l) => l());
  };
  const goOffline = () => {
    cancel(timer);
    set("offline");
  };
  const comeBack = () => {
    if (state !== "offline") return;
    set("back");
    timer = later(() => set("online"), BACK_ONLINE_MS);
  };

  return {
    getState: () => state,
    subscribe(listener) {
      if (listeners.size === 0) {
        page.addEventListener("offline", goOffline);
        page.addEventListener("online", comeBack);
        if (!online()) state = "offline";
        else if (state === "offline") state = "online";
      }
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size > 0) return;
        page.removeEventListener("offline", goOffline);
        page.removeEventListener("online", comeBack);
      };
    },
  };
}

/** Which line to show, or null for none. */
export function connectionText(state, { mode, waiting }) {
  if (state === "offline") return CONNECTION_TEXT.offline;
  if (state !== "back") return null;
  if (mode !== "account") return CONNECTION_TEXT.guest;
  return waiting ? CONNECTION_TEXT.sending : CONNECTION_TEXT.account;
}
