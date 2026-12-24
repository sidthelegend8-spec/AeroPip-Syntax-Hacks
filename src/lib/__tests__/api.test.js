import { afterEach, describe, expect, it, vi } from "vitest";
import { api } from "../api";

afterEach(() => vi.unstubAllGlobals());

describe("calls to our server", () => {
  it("says which account the page is showing, only when there is one", async () => {
    const fetch = vi.fn(async () => new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetch);
    await api("DELETE", "/api/progress", undefined, "u-1");
    await api("POST", "/api/progress", { since: 0 }, "u-1");
    await api("POST", "/api/auth/google", {});
    const headers = fetch.mock.calls.map(([, init]) => Object.fromEntries(new Headers(init.headers)));
    expect(headers).toEqual([{ "x-account": "u-1" }, { "x-account": "u-1", "content-type": "application/json" }, { "content-type": "application/json" }]);
  });
});
