import { afterEach, describe, expect, it, vi } from "vitest";
import { sendReport } from "../send";

afterEach(() => vi.unstubAllGlobals());

describe("sendReport", () => {
  it.each([[201, "sent"], [429, "busy"], [400, "failed"], [503, "failed"]])("turns %i into %s", async (status, outcome) => {
    vi.stubGlobal("window", { innerWidth: 390, innerHeight: 844 });
    const fetch = vi.fn(async () => new Response(null, { status }));
    vi.stubGlobal("fetch", fetch);
    expect(await sendReport({ kind: "bug", reason: "typo", note: "", page: "/" })).toBe(outcome);
    expect(fetch.mock.calls[0][0]).toBe("/api/report");
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ kind: "bug", reason: "typo", note: "", page: "/", screen: { width: 390, height: 844 } });
  });

  it("fails politely with no connection", async () => {
    vi.stubGlobal("window", { innerWidth: 390, innerHeight: 844 });
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("offline"); }));
    expect(await sendReport({})).toBe("failed");
  });
});
