import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MISSIONS } from "@/content/radio";
import { SCENES } from "@/lib/radio/scenes";
import { InteractiveWidget } from "../InteractiveWidget";
import { RadioPracticeLabContent } from "../LabPages";
import { RADIO_NOTICE, RadioPractice } from "../RadioPractice";
import { RadioScene } from "../RadioScene";

const html = renderToStaticMarkup(<RadioPractice />);
const [first] = MISSIONS[0].exchanges;

describe("RadioPractice", () => {
  it("says the airports are made up and must not be used on a real radio", () => {
    expect(RADIO_NOTICE).toMatch(/made up/);
    expect(RADIO_NOTICE).toMatch(/real radio/);
    expect(html).toContain(RADIO_NOTICE);
  });

  it("offers all six missions, the first one picked", () => {
    for (const m of MISSIONS) expect(html).toContain(m.title);
    const picker = html.slice(html.indexOf("<fieldset"), html.indexOf("</fieldset>"));
    expect(picker.match(/aria-pressed="true"/g)).toHaveLength(1);
  });

  it("opens on the first call with its situation, task and every phrase as a button", () => {
    expect(html).toContain("Call 1 of 4");
    expect(html).toContain(first.situation);
    expect(html).toContain(first.task);
    const bank = html.slice(html.indexOf('aria-label="Phrases"'));
    for (const p of first.phrases) expect(bank).toMatch(new RegExp(`<button[^>]*aria-pressed="false"[^>]*>${p.text}</button>`));
  });

  it("does not give the answer away, or ask for the microphone, before a call is sent", () => {
    expect(html).not.toContain("A complete call");
    expect(html).not.toMatch(/Hold to talk/);
  });

  it("works as a step inside a lesson", () => {
    expect(renderToStaticMarkup(<InteractiveWidget widget="radio-practice" />)).toContain(RADIO_NOTICE);
  });

  it("links to the lesson in the app, and to its overview on the public site", () => {
    expect(renderToStaticMarkup(<RadioPracticeLabContent />)).toContain('href="/curriculum/airspace/towered-and-nontowered"');
    expect(renderToStaticMarkup(<RadioPracticeLabContent inApp />)).toContain('href="/learn/airspace/towered-and-nontowered"');
  });
});

describe("RadioScene", () => {
  it.each(Object.entries(SCENES))("%s keeps the airplane inside the picture and describes it", (id, scene) => {
    const [x, y] = scene.at;
    expect(x).toBeGreaterThan(12);
    expect(x).toBeLessThan(308);
    expect(y).toBeGreaterThan(12);
    expect(y).toBeLessThan(202);
    expect(renderToStaticMarkup(<RadioScene scene={id} />)).toContain(scene.alt);
  });
});
