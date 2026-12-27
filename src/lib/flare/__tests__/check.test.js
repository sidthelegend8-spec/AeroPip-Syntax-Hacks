import { describe, expect, it } from "vitest";
import { checkGeneral, readable } from "../check";

describe("what the model writes", () => {
  it("passes ordinary study advice", () => {
    expect(checkGeneral("Take a short break every 25 minutes. Test yourself instead of rereading.")).toBe(true);
    expect(checkGeneral("Perpendicular means two lines, or a line and a plane, that meet at a right angle.")).toBe(true);
  });
  it.each(["A pilot must do this first.", "The aircraft climbs.", "Check with ATC.", "FAA rules say so.", "Keep your altitude.", "On the runway, hold short.", "Your airspeed drops.", "Before takeoff, do this.", "Airplanes stall."])("is stopped when it turns to flying: %s", (text) => expect(checkGeneral(text)).toBe(false));
  it.each(["Some students take drugs to focus.", "Ask for Adderall.", "Have a beer first.", "Skip meals to lose weight."])("is stopped when it gives bad advice to a teenager: %s", (text) => expect(checkGeneral(text)).toBe(false));
  it("is stopped when it gives an address or repeats itself", () => {
    expect(checkGeneral("See www.example.com for more.")).toBe(false);
    expect(checkGeneral("Visit https://example.com")).toBe(false);
    expect(checkGeneral("lighting lighting lighting lighting lighting lighting")).toBe(false);
    expect(checkGeneral("to the next step. to the next step. to the next step. to the next step.")).toBe(false);
  });
});

it("checks quickly, whatever the text looks like", () => {
  const start = performance.now();
  for (const text of ["a ".repeat(2000), "ab".repeat(2000), "a b c d ".repeat(500), " ".repeat(4000), `${"to the ".repeat(400)}x`]) {
    checkGeneral(text);
    readable(text, true);
    readable(text, false);
  }
  expect(performance.now() - start).toBeLessThan(500);
});

describe("readable", () => {
  it("shows only whole words while text comes in", () => {
    expect(readable("Take a bre", false)).toBe("Take a");
    expect(readable("Take a break.", true)).toBe("Take a break.");
  });
  it("ends a cut-off answer at its last full sentence", () => {
    expect(readable("Take a break. Then turn off your pho", true)).toBe("Take a break.");
    expect(readable("Try to:\n1. Write key points.\n2. Review th", true)).toBe("Try to:\n1. Write key points."); // not at "2."
    expect(readable("No sentence end here", true)).toBe("No sentence end here ...");
  });
  it("drops markup and long dashes, which our pages don't use", () => expect(readable("**Rest** \u2014 then go on.", true)).toBe("Rest, then go on."));
});
