import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ProgressGate } from "../ProgressGate";

const progress = { status: "ready", mode: "local", notice: null, loadError: null, retryLoad: () => {}, actions: { dismissNotice: () => {} } };
const auth = { status: "signed-out", available: true, canSignIn: true, busy: false, error: null, ended: false };
let now;
vi.mock("next/navigation", () => ({ usePathname: () => "/learn" }));
vi.mock("@/components/providers/ProgressProvider", () => ({ useProgress: () => now.progress }));
vi.mock("@/components/auth/useAuth", () => ({ useAuth: () => now.auth }));

const show = (p, a) => {
  now = { progress: { ...progress, ...p }, auth: { ...auth, ...a } };
  return renderToStaticMarkup(<ProgressGate>lessons</ProgressGate>).replaceAll("&#x27;", "'");
};
beforeEach(() => (now = null));

describe("what a learner is told above their lessons", () => {
  it("says nothing on a normal day", () => {
    expect(show()).toBe("lessons");
  });

  it("says a sign-in ran out, and offers to sign in again", () => {
    const html = show({ notice: "signed-out" }, { ended: true });
    expect(html).toContain("Your sign-in has ended. Sign in again to keep saving to your account.");
    expect(html).toContain("Sign in again</button>");
    expect(html).not.toContain("You're signed out.");
  });

  it("adds that unsent progress is safe on this device", () => {
    expect(show({ notice: "signed-out-unsent" }, { ended: true })).toContain("Your latest progress is still on this device");
  });

  it("keeps the plain message for someone who chose to sign out", () => {
    const html = show({ notice: "signed-out" });
    expect(html).toContain("You're signed out.");
    expect(html).not.toContain("Sign in again");
  });

  it("offers another try when progress can't be loaded", () => {
    const html = show({ status: "error", loadError: "No answer from our server." });
    expect(html).toContain("We couldn't load your progress");
    expect(html).toContain("No answer from our server.");
    expect(html).toContain("Try again");
  });
});
