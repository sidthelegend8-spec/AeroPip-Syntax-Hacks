// How Flare's window sits on the page: floating, or fixed to the side at full height. Remembered in this browser.

const KEY = "pilotpip.flare.look";
const listeners = new Set();
let look;

function saved() {
  try {
    return localStorage.getItem(KEY) === "full" ? "full" : "floating";
  } catch {
    return "floating"; // storage is blocked
  }
}

function set(next) {
  look = next;
  try {
    if (next === "full") localStorage.setItem(KEY, next);
    else localStorage.removeItem(KEY);
  } catch {
    // Then it lasts until the tab is closed.
  }
  listeners.forEach((run) => run());
}

export const windowLook = {
  get: () => (look ??= saved()),
  subscribe(run) {
    listeners.add(run);
    return () => listeners.delete(run);
  },
  toggle: () => set(windowLook.get() === "full" ? "floating" : "full"),
  reset: () => set("floating"),
};
