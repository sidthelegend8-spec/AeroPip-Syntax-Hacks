import { describe, expect, it, vi } from "vitest";
import { createProgressClient } from "../client";
import { createMemoryStore } from "../stores/local-store";

const catalog = { subjects: [{ id: "s", lessonIds: ["l1", "l2"], conceptIds: ["c"] }] };
const now = () => new Date("2026-10-21T12:00:00Z");

async function loadedClient(open = vi.fn(async ({ timeZone }) => createMemoryStore({ timeZone }))) {
  const client = createProgressClient({ open, now });
  client.ensureLoaded({ timeZone: "UTC" });
  await vi.waitFor(() => expect(client.getState().status).toBe("ready"));
  return { client, open };
}

describe("progress client", () => {
  it("starts in a loading state that matches the server snapshot", () => {
    const client = createProgressClient({ open: vi.fn(), now });
    expect(client.getState()).toBe(client.getServerState());
    expect(client.getState().status).toBe("loading");
  });

  it("loads once per tab no matter how many providers ask", async () => {
    const { client, open } = await loadedClient();
    client.ensureLoaded({ timeZone: "UTC" });
    client.ensureLoaded({ timeZone: "UTC" });
    expect(open).toHaveBeenCalledTimes(1);
    expect(client.getState()).toMatchObject({ status: "ready", mode: "memory", today: "2026-10-21" });
  });

  it("gives every subscriber the same, latest state after an action", async () => {
    const { client } = await loadedClient();
    const visible = vi.fn();
    const hidden = vi.fn();
    client.subscribe(visible);
    client.subscribe(hidden);
    const actions = client.actions(catalog);
    const result = await actions.completeLesson({ lessonId: "l1", subjectId: "s", sessionId: "x", correctFirstTry: 2, total: 2 });
    expect(result.event.xp).toBe(25);
    expect(result.newAchievements.map((a) => a.id)).toContain("first-flight");
    expect(visible).toHaveBeenCalled();
    expect(hidden).toHaveBeenCalled();
    expect(client.getState().data.events).toHaveLength(1);
  });

  it("clears a lesson draft when the lesson completes", async () => {
    const { client } = await loadedClient();
    const actions = client.actions(catalog);
    const draft = { sessionId: "x", position: 2, retryIds: [], firstTry: {}, startedAt: now().toISOString(), updatedAt: now().toISOString() };
    await actions.saveDraft("l1", draft);
    expect(client.getState().data.drafts.l1).toEqual(draft);
    await actions.completeLesson({ lessonId: "l1", subjectId: "s", sessionId: "x", correctFirstTry: 1, total: 2 });
    expect(client.getState().data.drafts.l1).toBeUndefined();
  });

  it("reports a failed save without losing the in-memory update", async () => {
    const { client } = await loadedClient();
    const actions = client.actions(catalog);
    await actions.updateProfile({ dailyGoal: 999 });
    expect(client.getState().saveError).toMatch(/could not be saved/);
  });

  it("surfaces load errors and can retry", async () => {
    let fail = true;
    const open = vi.fn(async ({ timeZone }) => {
      if (fail) throw new Error("blocked");
      return createMemoryStore({ timeZone });
    });
    const client = createProgressClient({ open, now });
    client.ensureLoaded({ timeZone: "UTC" });
    await vi.waitFor(() => expect(client.getState().status).toBe("error"));
    fail = false;
    await client.retryLoad();
    expect(client.getState().status).toBe("ready");
    client.stop();
  });
});
