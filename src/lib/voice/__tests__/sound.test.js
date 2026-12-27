import { describe, expect, it } from "vitest";
import { RATE, frame, isQuiet } from "../sound";

const quiet = (seconds) => new Float32Array(seconds * RATE);
const tone = (seconds, loud = 0.3) => Float32Array.from({ length: seconds * RATE }, (_, i) => loud * Math.sin(i / 3));
const join = (...parts) => Float32Array.from(parts.flatMap((part) => [...part]));
const seconds = (sound) => sound.length / RATE;
const pauseBefore = (sound) => sound.findIndex((v) => Math.abs(v) > 0.1) / RATE;

describe("frame", () => {
  it("leaves the same short pause before the first word, however soon or late it came", () => {
    for (const before of [0, 0.1, 1.5]) expect(pauseBefore(frame(join(quiet(before), tone(1), quiet(0.5))))).toBeCloseTo(0.3, 1);
  });

  it("cuts a long quiet end, and adds a pause when the button was let go too early", () => {
    expect(seconds(frame(join(tone(1), quiet(4))))).toBeCloseTo(1.6, 1);
    expect(seconds(frame(tone(1)))).toBeCloseTo(1.6, 1);
  });

  it("keeps pauses inside the call, and everything that was said", () => {
    const call = join(tone(0.5), quiet(1), tone(0.5));
    expect(seconds(frame(call))).toBeCloseTo(2.6, 1);
  });

  it("keeps quiet words beside loud ones", () => {
    expect(seconds(frame(join(quiet(1), tone(0.5, 0.04), tone(1, 0.4))))).toBeCloseTo(2.1, 1);
  });

  it("does not make a silent recording sound like something", () => {
    expect(isQuiet(frame(quiet(2)))).toBe(true);
  });
});
