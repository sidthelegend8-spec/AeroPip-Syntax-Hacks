import { describe, expect, it } from "vitest";
import { addDays, dayKey, diffDays, safeTimeZone } from "../dates";

describe("dayKey", () => {
  const lateUtc = new Date("2026-10-21T05:30:00Z");

  it("uses the learner's time zone, not UTC", () => {
    expect(dayKey(lateUtc, "UTC")).toBe("2026-10-21");
    expect(dayKey(lateUtc, "America/Los_Angeles")).toBe("2026-10-20");
  });

  it("handles half-hour offsets", () => {
    expect(dayKey(new Date("2026-10-21T19:00:00Z"), "Asia/Kolkata")).toBe("2026-10-22");
  });

  it("is stable across a DST change", () => {
    // US clocks spring forward at 07:00Z on 2026-03-08 in New York.
    expect(dayKey(new Date("2026-03-08T04:59:00Z"), "America/New_York")).toBe("2026-03-07");
    expect(dayKey(new Date("2026-03-08T07:59:00Z"), "America/New_York")).toBe("2026-03-08");
  });

  it("falls back to UTC for an unknown zone", () => {
    expect(safeTimeZone("Mars/Base")).toBe("UTC");
    expect(safeTimeZone("Europe/London")).toBe("Europe/London");
    expect(dayKey(lateUtc, "Mars/Base")).toBe("2026-10-21");
  });
});

describe("day arithmetic", () => {
  it("rolls over months, years and leap days", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("counts whole days between keys regardless of DST", () => {
    expect(diffDays("2026-03-07", "2026-03-09")).toBe(2);
    expect(diffDays("2026-11-01", "2026-10-31")).toBe(-1);
    expect(diffDays("2026-01-01", "2026-01-01")).toBe(0);
  });
});
