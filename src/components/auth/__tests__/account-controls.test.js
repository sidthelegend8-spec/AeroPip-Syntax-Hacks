import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const user = { id: "u", name: "Ava Lin", firstName: "Ava", email: "ava@example.com", avatarUrl: null };
const auth = vi.fn();
const progress = vi.fn();
vi.mock("../useAuth", () => ({ useAuth: () => auth() }));
vi.mock("@/components/providers/ProgressProvider", () => ({ useProgress: () => progress() }));
vi.mock("next/navigation", () => ({ usePathname: () => "/settings" }));
const { AccountButton, AccountCard, AccountPanel, SiteAccountButton } = await import("../AccountControls");

const guest = { status: "signed-out", canSignIn: true, user: null, busy: false, error: null };
const signedIn = { ...guest, status: "signed-in", canSignIn: false, user };
const html = (node) => renderToStaticMarkup(node);

beforeEach(() => {
  auth.mockReturnValue(guest);
  progress.mockReturnValue({ actions: {}, waiting: false });
});

describe("for a guest", () => {
  it("puts the age line and the Privacy Policy beside the Google button", () => {
    for (const node of [<AccountCard key="c" />, <AccountPanel key="p" />]) {
      expect(html(node)).toContain("Sign in with Google");
      expect(html(node)).toMatch(/13 and older/);
      expect(html(node)).toContain('href="/privacy"');
    }
  });

  it("opens a sign-in window from the small header buttons, which have no room for that", () => {
    for (const node of [<AccountButton key="a" />, <SiteAccountButton key="s" />]) {
      expect(html(node)).toMatch(/<button[^>]*aria-haspopup="dialog"/);
      expect(html(node)).toContain("<dialog");
    }
  });

  it("shows nothing about signing in while it is switched off", () => {
    auth.mockReturnValue({ ...guest, canSignIn: false });
    expect(html(<><AccountPanel /><AccountButton /><SiteAccountButton /></>)).toBe("");
    expect(html(<AccountCard />)).not.toMatch(/Google|13 and older/);
  });
});

describe("for a signed-in learner", () => {
  beforeEach(() => auth.mockReturnValue(signedIn));

  it("says whether everything is saved", () => {
    expect(html(<AccountCard />)).toMatch(/Saved to your account/);
    progress.mockReturnValue({ actions: {}, waiting: true });
    expect(html(<AccountCard />)).toMatch(/Waiting to save/);
  });

  it("offers sign out and account deletion", () => {
    expect(html(<AccountCard />)).toContain("Sign out");
    expect(html(<AccountCard />)).toContain("Delete my account");
  });

  it("shows why signing out failed", () => {
    auth.mockReturnValue({ ...signedIn, error: "You're still signed in. Check your connection and try again." });
    expect(html(<AccountCard />)).toMatch(/role="alert"[^>]*>You&#x27;re still signed in/);
    expect(html(<AccountPanel />)).toMatch(/role="alert"/);
  });
});
