import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createToasts } from "../toasts";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const make = () => createToasts({ later: (...a) => setTimeout(...a), cancel: (t) => clearTimeout(t) });

describe("pop-up messages", () => {
  it("lets good news leave by itself after 4 seconds", () => {
    const toasts = make();
    toasts.show({ tone: "good", text: "Report sent. Thank you." });
    vi.advanceTimersByTime(3999);
    expect(toasts.current()?.text).toBe("Report sent. Thank you.");
    vi.advanceTimersByTime(1);
    expect(toasts.current()).toBeNull();
  });

  it("keeps a problem until someone closes it", () => {
    const toasts = make();
    toasts.show({ tone: "bad", text: "Your last answer didn't save." });
    vi.advanceTimersByTime(600_000);
    expect(toasts.current()).not.toBeNull();
    toasts.close();
    expect(toasts.current()).toBeNull();
  });

  it("shows one at a time, and an old timer or an old id never closes the new one", () => {
    const toasts = make();
    const first = toasts.show({ tone: "good", text: "one" });
    vi.advanceTimersByTime(3000);
    toasts.show({ tone: "bad", text: "two" });
    vi.advanceTimersByTime(5000);
    toasts.close(first);
    expect(toasts.current()?.text).toBe("two");
  });

  it("tells the screen about every change until it stops listening", () => {
    const toasts = make();
    const heard = vi.fn();
    const stop = toasts.subscribe(heard);
    toasts.show({ tone: "info", text: "x" });
    toasts.close();
    expect(heard).toHaveBeenCalledTimes(2);
    stop();
    toasts.show({ tone: "info", text: "y" });
    expect(heard).toHaveBeenCalledTimes(2);
  });
});
