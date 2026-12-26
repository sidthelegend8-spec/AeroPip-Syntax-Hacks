import { describe, expect, it, vi } from "vitest";
import { createCalls } from "../browser";

const UA = {
  android: "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36",
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Mobile/15E148 Safari/604.1",
  oldIphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 16_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.3 Mobile/15E148 Safari/604.1",
  instagram: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22G86 Instagram 390.0.0.28.85",
  mac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Safari/605.1.15",
};

/** A browser with just enough in it. `answer` is what the learner taps in the browser's own question. */
function fakeBrowser({ ua = UA.android, permission = "default", answer = "granted", push = true, touch = 0, homeScreen = false, saved = null } = {}) {
  const store = new Map(saved ? [["contrail.calls", JSON.stringify(saved)]] : []);
  let subscription = null;
  let next = 1;
  const manager = {
    getSubscription: async () => subscription,
    subscribe: vi.fn(async () => {
      const id = next++;
      subscription = {
        endpoint: `https://push.test/${id}`,
        toJSON: () => ({ endpoint: `https://push.test/${id}`, keys: { p256dh: "p", auth: "a" } }),
        unsubscribe: vi.fn(async () => {
          subscription = null;
          return true;
        }),
      };
      return subscription;
    }),
  };
  const registration = { pushManager: manager };
  const Notification = { permission, requestPermission: vi.fn(async () => (Notification.permission = answer)) };
  return {
    manager,
    store,
    localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) },
    matchMedia: () => ({ matches: homeScreen }),
    navigator: {
      userAgent: ua,
      maxTouchPoints: touch,
      ...(push ? { serviceWorker: { register: vi.fn(async () => registration), ready: Promise.resolve(registration), getRegistration: async () => registration } } : {}),
    },
    ...(push ? { PushManager: class {}, Notification } : {}),
  };
}

function setUp(options = {}, { sender = "key", ok = true } = {}) {
  const browser = fakeBrowser(options);
  const api = vi.fn(async () => ({ status: ok ? 204 : 0 }));
  return { browser, api, calls: createCalls({ sender, browser, api }) };
}
const NOW = { today: "2026-12-26", timeZone: "America/Los_Angeles" };
const sent = (api) => api.mock.calls;

describe("where Pip can call", () => {
  it.each([
    ["Android", {}, "ready"],
    ["a computer", { ua: UA.mac }, "ready"],
    ["Safari on iPhone, which needs the Home Screen first", { ua: UA.iphone, push: false }, "iphone"],
    ["Safari on iPad, which says it is a Mac", { ua: UA.mac, push: false, touch: 5 }, "iphone"],
    ["PilotPip on the Home Screen of an iPhone", { ua: UA.iphone, homeScreen: true }, "ready"],
    ["an iPhone that is too old", { ua: UA.oldIphone, push: false }, "none"],
    ["Instagram's own browser", { ua: UA.instagram, push: false }, "none"],
    ["a browser without notifications", { push: false }, "none"],
    ["a browser where they are blocked", { permission: "denied" }, "blocked"],
  ])("%s", (_where, options, support) => expect(setUp(options).calls.getState().support).toBe(support));

  it("is off everywhere until the site has its key", () => {
    expect(setUp({}, { sender: "" }).calls.getState().support).toBe("off");
  });

  it("works where the browser blocks its storage", () => {
    const { calls, browser } = setUp();
    Object.defineProperty(browser, "localStorage", { get: () => { throw new Error("blocked"); } });
    expect(calls.getState()).toMatchObject({ support: "ready", hour: null, asked: false });
    expect(() => calls.markAsked()).not.toThrow();
  });
});

describe("asking", () => {
  it("happens once, and only where it can lead somewhere", () => {
    const { calls } = setUp();
    expect(calls.getState().shouldAsk).toBe(true);
    calls.markAsked();
    expect(calls.getState().shouldAsk).toBe(false);
    expect(setUp({ ua: UA.iphone, push: false }).calls.getState().shouldAsk).toBe(true);
    expect(setUp({ permission: "denied" }).calls.getState().shouldAsk).toBe(false);
    expect(setUp({ push: false }).calls.getState().shouldAsk).toBe(false);
  });
});

describe("turning calls on", () => {
  it("asks the browser, then saves where, when and from which day", async () => {
    const { calls, api, browser } = setUp();
    expect(await calls.turnOn(16, NOW)).toBe("on");
    expect(browser.navigator.serviceWorker.register).toHaveBeenCalledWith("/sw.js", { updateViaCache: "none" });
    expect(browser.manager.subscribe).toHaveBeenCalledWith({ userVisibleOnly: true, applicationServerKey: "key" });
    expect(sent(api)).toEqual([["POST", "/api/calls", { endpoint: "https://push.test/1", p256dh: "p", auth: "a", hour: 16, timeZone: NOW.timeZone, lastDay: "2026-12-26" }]]);
    expect(calls.getState()).toMatchObject({ hour: 16, asked: true, shouldAsk: false });
  });

  it("does nothing after a no, and says if it is blocked now", async () => {
    for (const [answer, result] of [["denied", "blocked"], ["default", "closed"]]) {
      const { calls, api } = setUp({ answer });
      expect(await calls.turnOn(16, NOW)).toBe(result);
      expect(api).not.toHaveBeenCalled();
      expect(calls.getState().hour).toBeNull();
    }
  });

  it("takes everything back if it can't be saved", async () => {
    const { calls, browser } = setUp({}, { ok: false });
    expect(await calls.turnOn(16, NOW)).toBe("failed");
    expect(await browser.manager.getSubscription()).toBeNull();
    expect(calls.getState().hour).toBeNull();
  });

  it("signs up again when the browser still holds a sign-up for an older key", async () => {
    const { calls, browser } = setUp();
    await browser.manager.subscribe();
    browser.manager.subscribe.mockRejectedValueOnce(new Error("InvalidStateError"));
    expect(await calls.turnOn(19, NOW)).toBe("on");
  });

  it("gives up after a while when the network blocks push services", async () => {
    vi.useFakeTimers();
    const { calls, browser } = setUp();
    browser.manager.subscribe.mockReturnValue(new Promise(() => {}));
    const result = calls.turnOn(16, NOW);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(await result).toBe("failed");
    vi.useRealTimers();
  });

  it("waits for a browser that has never used notifications, which can take half a minute", async () => {
    vi.useFakeTimers();
    const { calls, browser } = setUp();
    const real = browser.manager.subscribe.getMockImplementation();
    browser.manager.subscribe.mockImplementation((options) => new Promise((done) => setTimeout(() => done(real(options)), 40_000)));
    const result = calls.turnOn(16, NOW);
    await vi.advanceTimersByTimeAsync(40_000);
    expect(await result).toBe("on");
    vi.useRealTimers();
  });

  it("keeps the old hour if a new one can't be saved", async () => {
    const { calls, api } = setUp();
    await calls.turnOn(16, NOW);
    api.mockResolvedValueOnce({ status: 0 });
    expect(await calls.turnOn(19, NOW)).toBe("failed");
    expect(calls.getState().hour).toBe(16);
  });
});

describe("keeping up", () => {
  const on = async (options, extra) => {
    const all = setUp(options, extra);
    await all.calls.turnOn(16, NOW);
    all.api.mockClear();
    return all;
  };

  it("tells the server once about each new day of study", async () => {
    const { calls, api } = await on();
    await calls.studied("2026-12-26", NOW.timeZone); // the day it was turned on, which the server has
    await calls.studied("2026-12-20", NOW.timeZone);
    expect(api).not.toHaveBeenCalled();
    await calls.studied("2026-12-27", NOW.timeZone);
    await calls.studied("2026-12-27", NOW.timeZone);
    expect(sent(api).map(([, , body]) => body.lastDay)).toEqual(["2026-12-27"]);
  });

  it("follows the learner to another time zone", async () => {
    const { calls, api } = await on();
    await calls.studied("2026-12-26", "Asia/Tokyo");
    expect(sent(api)[0][2]).toMatchObject({ timeZone: "Asia/Tokyo", lastDay: "2026-12-26" });
  });

  it("signs up again if the browser dropped its sign-up", async () => {
    const { calls, api, browser } = await on();
    await (await browser.manager.getSubscription()).unsubscribe();
    await calls.studied("2026-12-27", NOW.timeZone);
    expect(sent(api)[0][2].endpoint).toBe("https://push.test/2");
  });

  it("tries again on the next visit if the server couldn't be reached", async () => {
    const { calls, api } = await on();
    api.mockResolvedValueOnce({ status: 0 });
    await calls.studied("2026-12-27", NOW.timeZone);
    await calls.studied("2026-12-27", NOW.timeZone);
    expect(api).toHaveBeenCalledTimes(2);
  });

  it("says nothing to the server while calls are off or blocked", async () => {
    const off = setUp();
    await off.calls.studied("2026-12-27", NOW.timeZone);
    expect(off.api).not.toHaveBeenCalled();
    const { calls, api, browser } = await on();
    browser.Notification.permission = "denied";
    await calls.studied("2026-12-27", NOW.timeZone);
    expect(api).not.toHaveBeenCalled();
    expect(calls.getState()).toMatchObject({ support: "blocked", hour: null });
  });
});

describe("turning calls off", () => {
  it("removes the sign-up here and on the server", async () => {
    const { calls, api, browser } = setUp();
    await calls.turnOn(16, NOW);
    api.mockClear();
    await calls.turnOff();
    expect(await browser.manager.getSubscription()).toBeNull();
    expect(sent(api)).toEqual([["DELETE", "/api/calls", { endpoint: "https://push.test/1" }]]);
    expect(calls.getState()).toMatchObject({ hour: null, asked: true });
  });

  it("is off here even without a connection: the next call then finds nobody, and the server forgets the browser", async () => {
    const { calls, api, browser } = setUp();
    await calls.turnOn(16, NOW);
    api.mockResolvedValueOnce({ status: 0 });
    await calls.turnOff();
    expect(await browser.manager.getSubscription()).toBeNull();
    expect(calls.getState().hour).toBeNull();
  });
});
