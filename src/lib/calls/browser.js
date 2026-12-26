// Pip's calls in this browser: whether it can show them, turning them on and off, and telling the server about new days
// of study. Nothing here knows who the learner is.

const NOTE_KEY = "contrail.calls"; // { asked, hour, day, timeZone }: hour is null while calls are off
const MAX_WAIT = 60_000; // a browser's very first sign-up took 27 seconds in a test
const EMPTY = { asked: false, hour: null, day: null, timeZone: null };

/** @param {{ sender: string, browser: any, api: Function }} deps `sender` is the site's public key, empty while the feature is off */
export function createCalls({ sender, browser, api }) {
  let note = null; // read from storage when first needed
  const listeners = new Set();
  const changed = () => listeners.forEach((l) => l());

  function readNote() {
    if (note) return note;
    try {
      note = { ...EMPTY, ...JSON.parse(browser.localStorage.getItem(NOTE_KEY)) };
    } catch {
      note = EMPTY;
    }
    return note;
  }

  function saveNote(patch) {
    note = { ...readNote(), ...patch };
    try {
      browser.localStorage.setItem(NOTE_KEY, JSON.stringify(note));
    } catch {
      // Without storage, calls work until the page closes, and Settings can't show that they are on.
    }
    changed();
  }

  /** "ready", "blocked" by the learner, "iphone" (needs the Home Screen first), "none", or "off" for the whole site. */
  function support() {
    if (!sender) return "off";
    const { navigator, Notification, PushManager } = browser;
    if (isApplePhone(navigator) && !onHomeScreen()) return canGoToHomeScreen(navigator.userAgent) ? "iphone" : "none";
    if (!navigator.serviceWorker || !PushManager || !Notification) return "none";
    return Notification.permission === "denied" ? "blocked" : "ready";
  }

  const onHomeScreen = () => browser.matchMedia("(display-mode: standalone)").matches || browser.navigator.standalone === true;

  function getState() {
    const can = support();
    const { asked, hour } = readNote();
    const allowed = can === "ready" && browser.Notification.permission === "granted";
    return {
      support: can,
      hour: allowed ? hour : null,
      asked,
      shouldAsk: !asked && (can === "ready" || can === "iphone") && !(allowed && hour),
      homeScreen: can !== "off" && onHomeScreen(),
    };
  }

  /** This browser's sign-up at its push service. Makes one if there is none. */
  async function signUp() {
    await browser.navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
    const { pushManager } = await browser.navigator.serviceWorker.ready;
    const options = { userVisibleOnly: true, applicationServerKey: sender };
    try {
      return await inTime(pushManager.subscribe(options));
    } catch (error) {
      const old = await pushManager.getSubscription(); // made for an older key of ours
      if (!old) throw error;
      await old.unsubscribe();
      return inTime(pushManager.subscribe(options));
    }
  }

  async function save(choices) {
    const { endpoint, keys } = (await signUp()).toJSON();
    const { status } = await api("POST", "/api/calls", { endpoint, p256dh: keys.p256dh, auth: keys.auth, hour: choices.hour, timeZone: choices.timeZone, lastDay: choices.day });
    if (status !== 204) throw new Error(`Not saved: ${status}`);
    saveNote({ ...choices, asked: true });
  }

  async function cancelSignUp() {
    const registration = await browser.navigator.serviceWorker?.getRegistration();
    const old = await registration?.pushManager.getSubscription();
    await old?.unsubscribe();
    return old?.endpoint;
  }

  return {
    getState,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    /** Another tab changed something, or the learner may have changed the browser's settings. */
    refresh() {
      note = null;
      changed();
    },
    markAsked: () => saveNote({ asked: true }),

    /**
     * Turns calls on, or changes the hour. Must start from a tap: iPhones refuse to ask otherwise.
     * Turning on counts as a day of study, so someone who was away for weeks still gets calls.
     * @returns {Promise<"on" | "blocked" | "closed" | "failed">} "closed": the learner didn't answer the browser's question
     */
    async turnOn(hour, { today, timeZone }) {
      const wasOn = getState().hour !== null;
      try {
        const answer = await browser.Notification.requestPermission();
        if (answer !== "granted") {
          changed();
          return answer === "denied" ? "blocked" : "closed";
        }
        await save({ hour, timeZone, day: today });
        return "on";
      } catch {
        if (!wasOn) await cancelSignUp().catch(() => {});
        changed();
        return "failed";
      }
    },

    async turnOff() {
      saveNote({ hour: null, asked: true });
      try {
        // Without the sign-up nothing can arrive. If the server isn't reached, it finds that out at the next call.
        const endpoint = await cancelSignUp();
        if (endpoint) await api("DELETE", "/api/calls", { endpoint });
      } catch {
        // The browser has nothing to cancel.
      }
    },

    /** Tells the server about a new day of study or time zone. A failure is tried again on the next visit. */
    async studied(day, timeZone) {
      const { hour } = getState();
      const { day: known, timeZone: knownZone } = readNote();
      if (hour === null || (day <= known && timeZone === knownZone)) return;
      try {
        await save({ hour, timeZone, day: day > known ? day : known });
      } catch {
        // Nothing the learner has to know about.
      }
    },
  };
}

/** Some networks block push services, and the browser then waits for ever. */
const inTime = (work) => Promise.race([work, new Promise((_, fail) => setTimeout(fail, MAX_WAIT, new Error("No answer")))]);

/** iPads say they are a Mac, but no Mac has a touch screen. */
const isApplePhone = ({ userAgent, maxTouchPoints }) => /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1);

/** Notifications came with iOS 16.4. Browsers inside other apps, such as Instagram's, leave "Safari" out and can't add to the Home Screen. */
function canGoToHomeScreen(userAgent) {
  const [, major, minor] = userAgent.match(/(?:Version\/|OS )(\d+)[._](\d+)/) ?? [null, 99, 0];
  return /Safari\//.test(userAgent) && Number(major) + Number(minor) / 100 >= 16.04;
}
