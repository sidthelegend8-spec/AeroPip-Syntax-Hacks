import { describe, expect, it } from "vitest";
import { ERROR_CODE, errorCode, isOldVersion } from "../problems";

describe("the code on the error page", () => {
  it("is the server's own digest when there is one", () => {
    expect(errorCode(Object.assign(new Error("x"), { digest: "2338423342" }))).toBe("2338423342");
  });

  it("is otherwise short, always the same for one crash, and different for another", () => {
    const crash = new TypeError("Cannot read properties of undefined");
    expect(errorCode(crash)).toMatch(/^[0-9A-F]{6}$/);
    expect(errorCode(crash)).toBe(errorCode(crash));
    expect(errorCode(new Error("something else"))).not.toBe(errorCode(crash));
  });

  it("works for anything that can be thrown, and always fits a report", () => {
    for (const thrown of [undefined, null, "text", 5, {}, { digest: 7 }, { digest: "<b>" }, { message: {} }]) expect(errorCode(thrown)).toMatch(ERROR_CODE);
  });
});

describe("a page file that is gone", () => {
  it("means a newer version, not a crash", () => {
    expect(isOldVersion(Object.assign(new Error("x"), { name: "ChunkLoadError" }))).toBe(true);
    expect(isOldVersion(new TypeError("Failed to fetch dynamically imported module: https://x"))).toBe(true);
    expect(isOldVersion(new Error("Cannot read properties of undefined"))).toBe(false);
    expect(isOldVersion(undefined)).toBe(false);
    expect(isOldVersion({ message: {} })).toBe(false);
  });
});
