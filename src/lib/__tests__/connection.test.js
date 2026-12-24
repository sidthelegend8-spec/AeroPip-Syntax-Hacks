import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CONNECTION_TEXT, connectionText, createConnection } from "../connection";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

function setup(online = true) {
  const page = new EventTarget();
  const connection = createConnection({ page, online: () => online, later: (...a) => setTimeout(...a), cancel: (t) => clearTimeout(t) });
  const go = (name) => page.dispatchEvent(new Event(name));
  return { connection, go };
}

describe("the connection", () => {
  it("goes offline, says it is back, then goes quiet after 4 seconds", () => {
    const { connection, go } = setup();
    connection.subscribe(() => {});
    expect(connection.getState()).toBe("online");
    go("offline");
    expect(connection.getState()).toBe("offline");
    go("online");
    expect(connection.getState()).toBe("back");
    vi.advanceTimersByTime(4000);
    expect(connection.getState()).toBe("online");
  });

  it("does not hide the strip when the connection drops again right away", () => {
    const { connection, go } = setup();
    connection.subscribe(() => {});
    go("offline");
    go("online");
    go("offline");
    vi.advanceTimersByTime(10_000);
    expect(connection.getState()).toBe("offline");
  });

  it("knows when the page was opened without a connection", () => {
    const { connection } = setup(false);
    connection.subscribe(() => {});
    expect(connection.getState()).toBe("offline");
  });

  it("stops listening when nobody shows it", () => {
    const { connection, go } = setup();
    connection.subscribe(() => {})();
    go("offline");
    expect(connection.getState()).toBe("online");
  });
});

describe("what the strip says", () => {
  it("only says an account is up to date once everything was sent", () => {
    expect(connectionText("back", { mode: "account", waiting: true })).toBe(CONNECTION_TEXT.sending);
    expect(connectionText("back", { mode: "account", waiting: false })).toBe(CONNECTION_TEXT.account);
    expect(connectionText("back", { mode: "local", waiting: false })).toBe(CONNECTION_TEXT.guest);
  });

  it("says nothing while all is well", () => {
    expect(connectionText("online", { mode: "local", waiting: false })).toBeNull();
    expect(connectionText("offline", { mode: "account", waiting: true })).toBe(CONNECTION_TEXT.offline);
  });
});
