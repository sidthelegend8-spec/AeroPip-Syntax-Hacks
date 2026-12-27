import { readFileSync, readdirSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import PrivacyPage from "@/app/(site)/privacy/page";
import TermsPage from "@/app/(site)/terms/page";
import DisclaimerPage from "@/app/(site)/disclaimer/page";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MODELS, downloadBytes, megabytes } from "@/lib/flare/model";
import { LEGAL } from "@/lib/legal";
import nextConfig from "../../../../next.config.mjs";

const pages = {
  privacy: renderToStaticMarkup(<PrivacyPage />),
  terms: renderToStaticMarkup(<TermsPage />),
  disclaimer: renderToStaticMarkup(<DisclaimerPage />),
};
const footer = renderToStaticMarkup(<SiteFooter />);

describe("legal details", () => {
  it("names a real operator and state, and an email that is real or still blank", () => {
    expect(LEGAL.owner.trim().length).toBeGreaterThan(1);
    expect(LEGAL.email).toMatch(/^([^@\s]+@[^@\s]+\.[a-z]{2,})?$/i);
    expect(LEGAL.state.trim().length).toBeGreaterThan(1);
    expect(LEGAL.effective).toMatch(/^[A-Z][a-z]+ \d{1,2}, \d{4}$/);
  });
});

describe.each(["privacy", "terms", "disclaimer"])("%s page", (name) => {
  const html = pages[name];

  it("has no unfilled [PLACEHOLDER] text", () => {
    expect(html).not.toMatch(/\[[A-Z][A-Z ,/]+\]/);
  });

  it("never shows an empty contact link", () => {
    expect(html).not.toContain('href="mailto:"');
  });

  it("does not claim that there is no sign-in, or that nothing is ever stored", () => {
    expect(html).not.toMatch(/there is no sign-in|do not keep a database of learners|never asks for your name|does not set cookies\./i);
    expect(html).not.toContain("Supabase");
  });

  it("uses no em dashes", () => {
    expect(html).not.toContain("\u2014");
  });
});

describe.each(["privacy", "terms"])("%s page contents list", (name) => {
  const html = pages[name];

  it("links every entry to a section that exists, with unique ids", () => {
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
    const targets = [...new Set([...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]))];
    expect(targets.length).toBeGreaterThan(10);
    for (const t of targets) expect(ids).toContain(t);
  });

  it("shows the effective date and the operator", () => {
    expect(html).toContain(`Effective ${LEGAL.effective}`);
    expect(html).toContain(LEGAL.owner);
  });
});

describe("who PilotPip is not connected to", () => {
  it("is stated in the owner's own words, in both the terms and the privacy policy", () => {
    const statement =
      "PilotPip is an independent educational passion project and is not affiliated with, endorsed by, or connected to the Federal Aviation Administration (FAA) or any commercial flight school, academy, or ground school.";
    for (const name of ["terms", "privacy"]) expect(pages[name], name).toContain(statement);
  });
});

describe("terms of use", () => {
  it("names the governing state", () => {
    expect(pages.terms).toContain(`laws of the State of ${LEGAL.state}`);
  });
});

describe("privacy policy", () => {
  const { privacy } = pages;

  it("says that guests' progress stays in the browser and that no account is needed", () => {
    expect(privacy).toContain("Vercel");
    expect(privacy).toMatch(/do not need an account/);
    expect(privacy).toMatch(/without signing in[^.]*saved only in your browser/);
    expect(privacy).toMatch(/does not set cookies unless you sign in/);
  });

  // Checked against the columns of our own tables, which accounts-db.test.js lists.
  it("lists everything that signing in stores, and nothing that it doesn't", () => {
    const signIn = privacy.slice(privacy.indexOf("3.2 If you sign in"), privacy.indexOf("3.3 Information"));
    for (const item of [/your name/i, /email address/, /profile picture/, /Google account ID/, /when you signed in/]) expect(signIn, String(item)).toMatch(item);
    expect(signIn).toMatch(/do not keep the access that Google gives us/);
    expect(signIn).not.toMatch(/IP|type of browser/);
    expect(privacy).not.toMatch(/sign-in provider|Google and Neon use cookies/);
    for (const item of ["display name", "daily goal", "time zone", "reminder", "half-finished lessons"]) expect(privacy, item).toContain(item);
    expect(privacy).toContain("Neon");
    expect(privacy).toMatch(/never see your Google password/);
  });

  it("explains how to delete an account, where the button really is", () => {
    expect(privacy).toMatch(/Delete my account/);
    expect(readFileSync("src/components/auth/AccountControls.js", "utf8")).toContain("Delete my account");
    // Progress, settings, half-finished lessons, the link to Google and sign-ins all go with the account.
    expect(readFileSync("neon/migrations/0002_own_accounts.sql", "utf8").match(/references public\.learners \(id\) on delete cascade/g)).toHaveLength(5);
  });
});

describe("site footer", () => {
  it("links all six labs and the legal pages", () => {
    for (const path of ["four-forces", "route-planner", "airspace-explorer", "metar-decoder", "load-and-balance-lab", "radio-practice"]) {
      expect(footer).toContain(`href="/lab/${path}"`);
    }
    for (const path of ["/privacy", "/terms", "/disclaimer"]) expect(footer).toContain(`href="${path}"`);
    expect(footer).not.toContain('href="mailto:"');
  });
});

describe("contact email", () => {
  const saved = LEGAL.email;
  afterEach(() => {
    LEGAL.email = saved;
  });
  const render = () => [<PrivacyPage key="p" />, <TermsPage key="t" />, <DisclaimerPage key="d" />].map((page) => renderToStaticMarkup(page));

  it("is a mailto link everywhere once it is set", () => {
    LEGAL.email = "hello@example.com";
    for (const html of [...render(), renderToStaticMarkup(<SiteFooter />)]) expect(html).toContain('href="mailto:hello@example.com"');
  });

  it("says the address is coming while it is blank, and leaves it out of the footer", () => {
    LEGAL.email = "";
    for (const html of render()) expect(html).toContain("our contact address (coming soon)");
    expect(renderToStaticMarkup(<SiteFooter />)).not.toContain("Contact:");
  });
});

describe("Flare", () => {
  const { privacy, terms, disclaimer } = pages;
  const section = privacy.slice(privacy.indexOf("3.10 Flare"), privacy.indexOf('id="how-we-use"'));

  it("is where its own links lead", () => {
    expect(privacy).toContain('id="flare"');
    expect(terms).toContain('id="flare"');
  });

  it("has its download described as it is: from where, how big, and what that company sees", () => {
    for (const model of Object.values(MODELS)) expect(model.host).toBe("https://huggingface.co");
    for (const device of ["webgpu", "wasm"]) expect(section).toContain(megabytes(downloadBytes(device)));
    for (const item of [/Hugging Face, Inc\./, /your IP address/, /type of browser/, /not to send it cookies/, /until you press the download button/]) expect(section).toMatch(item);
    expect(privacy.slice(privacy.indexOf('id="sharing"'), privacy.indexOf('id="retention"'))).toContain("Hugging Face");
  });

  // The page promises that questions stay on the device. These are the only places the code could send one from.
  it("really keeps questions on the device", async () => {
    expect(section).toMatch(/not\s+sent to us or to anyone else/);
    const files = ["src/lib/flare", "src/components/flare"].flatMap((folder) => readdirSync(folder).filter((f) => f.endsWith(".js")).map((f) => `${folder}/${f}`));
    const code = [...files, "public/flare/worker.js", "public/flare/download.js"].map((file) => [file, readFileSync(file, "utf8")]);
    expect(code.length).toBeGreaterThan(15);
    for (const [file, text] of code) expect(text, file).not.toMatch(/sendBeacon|XMLHttpRequest|WebSocket|EventSource|method: *"(POST|PUT)"|@\/lib\/api|track\(/);
    const fetches = code.filter(([, text]) => /\bfetch\(/.test(text)).map(([file]) => file);
    expect(fetches).toEqual(["src/components/flare/flare.js", "public/flare/download.js"]); // the lessons, and the model
    const rules = (await nextConfig.headers()).find(({ source }) => source === "/flare/worker.js").headers.find((h) => h.key === "Content-Security-Policy").value;
    expect(rules.match(/https:[^ ;]+/g)).toEqual(["https://huggingface.co", "https://*.hf.co"]);
  });

  it("can be cleared where the policy says", () => {
    expect(privacy).toMatch(/Clear Flare data/);
    for (const file of ["src/components/settings/SettingsPanel.js", "src/components/flare/AboutFlare.js"]) expect(readFileSync(file, "utf8")).toContain("Clear Flare data");
  });

  it("is never called an instructor or official, and may be wrong", () => {
    expect(terms).toMatch(/not a person, a flight instructor, an examiner, air traffic control/);
    expect(terms).toMatch(/AI makes mistakes/);
    expect(disclaimer).toMatch(/Never use it for a real flight or in an emergency/);
  });
});

describe("reports and feedback", () => {
  const { privacy } = pages;

  it("are described before anyone sends one: what, where, how long and how to delete", () => {
    expect(privacy).toMatch(/3\.7 Reports and feedback/);
    expect(privacy).toMatch(/a short error code/);
    expect(privacy).toMatch(/3\.8 Microphone/);
    expect(privacy).toMatch(/deleted after 12 months/);
    expect(privacy).toMatch(/send another one/);
  });

  it("are in the footer notice", () => {
    expect(footer).toContain(`Privacy Policy updated ${LEGAL.updated}`);
    expect(footer).toMatch(/sign in/);
    expect(footer).toMatch(/reports and feedback/);
    expect(footer).not.toMatch(/No cookies/);
  });
});
