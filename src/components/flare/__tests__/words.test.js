import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Words, pace, wordsOf } from "../Words";

const TEXT = "**Landing behind a larger airplane**: stay **at or above** its path.\n1. **12 min**: read it.";
const show = (props) => renderToStaticMarkup(<Words text={TEXT} {...props} />);
const plain = (html) => html.replace(/<\/p><p[^>]*>/g, "\n").replace(/<[^>]+>/g, "");
const delays = (html) => [...html.matchAll(/--at:(\d+)/g)].map((m) => Number(m[1]));

describe("words that arrive one by one", () => {
  it("say exactly what the text says", () => {
    expect(plain(show({}))).toBe(TEXT.replaceAll("**", ""));
    expect(plain(show({ streamed: true }))).toBe(TEXT.replaceAll("**", ""));
  });
  it("keep punctuation on its word, so a line never starts with a colon", () => {
    expect(wordsOf("a **larger airplane**: stay")).toEqual([[{ text: "a" }], [{ text: "larger", bold: true }], [{ text: "airplane", bold: true }, { text: ":" }], [{ text: "stay" }]]);
  });
  it("mark key terms, and only those", () => {
    expect(show({}).match(/<strong/g)).toHaveLength(10);
  });
  it("come in order", () => {
    const list = delays(show({}));
    expect(list[0]).toBe(0);
    expect(list).toEqual([...list].sort((a, b) => a - b));
  });
  it("never keep a long answer waiting", () => {
    for (const words of [1, 40, 120, 400]) expect(pace("word ".repeat(words)).total, words).toBeLessThanOrEqual(1500);
  });
  it("don't wait at all while the model writes: they come when they come", () => {
    expect(new Set(delays(show({ streamed: true })))).toEqual(new Set([0]));
  });
});
