import { describe, expect, it, vi } from "vitest";
import { watchVersion } from "../version";

function setup({ mine = "dpl_1", current = "dpl_2" } = {}) {
  const page = Object.assign(new EventTarget(), { visibilityState: "visible" });
  let time = 0;
  const onNew = vi.fn();
  const ask = vi.fn(async () => current);
  const stop = watchVersion(onNew, { mine, page, ask, now: () => time });
  const look = async (minutes) => {
    time += minutes * 60_000;
    page.dispatchEvent(new Event("visibilitychange"));
    await new Promise((r) => setTimeout(r, 0));
  };
  return { page, onNew, ask, stop, look };
}

describe("noticing a newer PilotPip", () => {
  it("tells the learner once", async () => {
    const { onNew, look } = setup();
    await look(20);
    await look(20);
    expect(onNew).toHaveBeenCalledTimes(1);
  });

  it("asks at most every 15 minutes, and never while the tab is hidden", async () => {
    const { page, ask, look } = setup({ current: "dpl_1" });
    await look(5);
    expect(ask).not.toHaveBeenCalled();
    page.visibilityState = "hidden";
    await look(20);
    expect(ask).not.toHaveBeenCalled();
    page.visibilityState = "visible";
    await look(0);
    await look(1);
    expect(ask).toHaveBeenCalledTimes(1);
  });

  it("stays quiet when the version is the same, unknown, or nobody is listening any more", async () => {
    for (const current of ["dpl_1", null, ""]) {
      const { onNew, look } = setup({ current });
      await look(20);
      expect(onNew).not.toHaveBeenCalled();
    }
    const { onNew, stop, look } = setup();
    stop();
    await look(20);
    expect(onNew).not.toHaveBeenCalled();
  });

  it("does nothing on a computer without a release name", async () => {
    const { ask, look } = setup({ mine: "" });
    await look(60);
    expect(ask).not.toHaveBeenCalled();
  });
});
