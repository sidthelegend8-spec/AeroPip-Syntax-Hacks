import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CALL_DAYS, callFor } from "../messages";

describe("what Pip says when calling", () => {
  it("calls on the day itself, then after 1, 3 and 7 days", () => {
    expect(CALL_DAYS).toEqual([0, 1, 3, 7]);
    for (const day of [2, 4, 5, 6, 8, 30]) expect(callFor(day)).toBeNull();
  });

  it("fits on a lock screen, shows a picture we have, and opens one of our pages", () => {
    for (const day of CALL_DAYS) {
      const { title, body, image, url } = callFor(day);
      expect(title.length).toBeLessThanOrEqual(40);
      expect(body.length).toBeLessThanOrEqual(60);
      expect(title + body).not.toMatch(/[\u2013\u2014]/);
      expect(existsSync(`public${image}`), image).toBe(true);
      expect(url).toMatch(/^\/[a-z]+$/);
    }
  });

  it("says when it is the last call", () => {
    expect(callFor(7).body).toMatch(/stop calling/);
    expect(callFor(3).body).not.toMatch(/stop calling/);
  });
});
