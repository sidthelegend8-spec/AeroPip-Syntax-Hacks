// Pop-up messages, one at a time. Good news leaves by itself after 4 seconds; a problem stays until someone acts on it.

const GOOD_NEWS_MS = 4000;

/** @typedef {{ id: number, tone: "good" | "bad" | "info", text: string, action?: { label: string, run: () => void } }} Toast */

export function createToasts({ later = setTimeout, cancel = clearTimeout } = {}) {
  let toast = null;
  let nextId = 1;
  let timer = null;
  const listeners = new Set();
  const set = (value) => {
    toast = value;
    listeners.forEach((l) => l());
  };

  /** Closes the message, or only the one with this id. */
  function close(id) {
    if (!toast || (id !== undefined && toast.id !== id)) return;
    cancel(timer);
    set(null);
  }

  return {
    current: () => toast,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    /** Shows a message in place of the one before. Returns its id. */
    show({ tone, text, action }) {
      cancel(timer);
      const id = nextId++;
      set({ id, tone, text, action });
      if (tone === "good") timer = later(() => close(id), GOOD_NEWS_MS);
      return id;
    },
    close,
  };
}

export const toasts = createToasts();
