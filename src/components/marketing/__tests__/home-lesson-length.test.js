import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import HomePage from "@/app/(site)/page";
import { getLesson, getSubjects } from "@/content";

const text = renderToStaticMarkup(<HomePage />).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const minutes = getSubjects().flatMap((s) => s.lessons.map((l) => l.estimatedMinutes));

describe("lesson length on the home page", () => {
  it("states the real average of the lessons' own estimates", () => {
    const average = Math.round(minutes.reduce((a, b) => a + b, 0) / minutes.length);
    expect(text).toContain(`About ${average} minutes each`);
  });

  it("does not promise a shorter lesson than the shortest one", () => {
    expect(Math.min(...minutes)).toBeGreaterThan(5);
    expect(text).not.toMatch(/five[- ]minute|5[- ]minute/i);
  });

  it("gives the first lesson its own estimate", () => {
    expect(getLesson("flight-fundamentals", "how-airplanes-fly").estimatedMinutes).toBe(6);
    expect(text).toContain("How Airplanes Fly takes about six minutes");
  });
});
