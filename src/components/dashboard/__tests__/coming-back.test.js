import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { StreakWeek, streakNote } from "@/components/progress/StreakWeek";
import { streakWeek } from "@/lib/progress/streak";
import { PipCard } from "../PipCard";
import { WelcomeBack } from "../WelcomeBack";

const render = (element) => renderToStaticMarkup(element);

describe("PipCard", () => {
  it("offers today's question while the learner hasn't studied today", () => {
    for (const mood of ["waiting", "cold", "dusty"]) {
      const html = render(<PipCard mood={{ mood, daysAway: 1 }} streak={0} />);
      expect(html).toContain('href="/preflight"');
      expect(html).toContain(`/${mood}.webp`);
    }
  });

  it("has nothing to ask once Pip is flying", () => {
    for (const mood of ["flying", "awake"]) expect(render(<PipCard mood={{ mood, daysAway: 0 }} streak={0} />)).not.toContain("<a ");
  });

  it("describes the picture in words", () => {
    expect(render(<PipCard mood={{ mood: "cold", daysAway: 1 }} streak={0} />)).toMatch(/alt="Pip shivers[^"]+"/);
  });
});

describe("WelcomeBack", () => {
  const back = (over) => render(<WelcomeBack mood={{ mood: "asleep", daysAway: 9 }} stage="Trainer" lessons={5} longest={6} next={{ href: "/learn/a/b", label: "Go straight to my lesson" }} {...over} />);

  it("shows what is still theirs and both ways in", () => {
    const html = back();
    expect(html).toContain("asleep for 9 days");
    for (const words of ["Trainer", "6 days", 'href="/preflight"', 'href="/learn/a/b"']) expect(html).toContain(words);
  });

  it("greets by name when there is one", () => {
    expect(back({ name: "Maya" })).toContain("Welcome back, Maya");
    expect(back()).toMatch(/Welcome back</);
  });
});

describe("StreakWeek", () => {
  it("says each day in words, not only with a symbol", () => {
    const html = render(<StreakWeek week={streakWeek(["2026-10-17", "2026-10-19", "2026-10-20"], "2026-10-21")} />);
    expect(html).toContain("Sunday: weather day");
    expect(html).toContain("Monday: studied");
    expect(html).toContain("Friday: no study");
    expect(html).toContain("Wednesday: today, not yet");
  });

  it("says a weather day kept the streak only when it did", () => {
    const note = (...days) => streakNote(streakWeek(days, "2026-10-21"));
    expect(note("2026-10-19", "2026-10-21")).toBe("You missed Tuesday, so it counts as your weather day. Your streak is safe.");
    expect(note("2026-10-15", "2026-10-17", "2026-10-20", "2026-10-21")).not.toContain("You missed"); // broken after the weather day
    expect(note("2026-10-20", "2026-10-21")).toContain("one a week");
  });
});
