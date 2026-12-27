import { describe, expect, it } from "vitest";
import { MISSIONS } from "@/content/radio";
import { symbols } from "../sounds";
import { understand } from "../understand";

const call = (mission, id) => MISSIONS.find((m) => m.id === mission).exchanges.find((e) => e.id === id);
const plain = (text) => symbols(text).map((s) => s.sound).join("");

describe("symbols", () => {
  it("writes every way to say a number the same", () => {
    for (const [a, b] of [["one three", "13"], ["one three", "1-3"], ["four two", "4-2"], ["four two", "4.2"], ["eight four two", "842"], ["two thousand five hundred", "2,500"], ["three thousand five hundred", "3500"], ["one two one point seven", "121.7"], ["one one niner point two", "119.2"]]) expect(plain(a), b).toBe(plain(b));
  });
  it("treats words that sound like numbers as those numbers", () => {
    expect(plain("Skyhawk for to Bravo")).toBe(plain("Skyhawk Four Two Bravo"));
  });
  it("keeps different numbers apart", () => {
    expect(plain("Runway four")).not.toBe(plain("Runway one three"));
  });
});

describe("understand", () => {
  const sure = (exchange, heard, ids) => expect(understand(exchange.phrases, heard)).toMatchObject({ ids, ask: null });

  it("finds the phrases in the order they were said", () => {
    sure(call("taxi", "hold-short"), "Runway 4, via Alpha, hold short of Runway 13, Skyhawk 42 Bravo.", ["runway", "alpha", "hold", "short"]);
    sure(call("taxi", "hold-short"), "Skyhawk 42 Bravo, hold short runway 13 via alpha runway 4", ["short", "hold", "alpha", "runway"]);
  });
  it("sees through what the model often mishears", () => {
    sure(call("taxi", "hold-short"), "Runway 4: Fire Alpha: Hold short of Runway 1-3 Sky hock 4-2 Bravo", ["runway", "alpha", "hold", "short"]);
    sure(call("takeoff", "line-up"), "Run Way 4, Line Up and Weight. Skyhawk 4-2 Bravo.", ["runway", "wait", "short"]);
    sure(call("first-call", "all-in-one"), "Cedar Valley ground sky hawk 842 bravo at the flight school ramp ready to taxi bfr to the north with information charley", ["ground", "full", "ramp", "ready", "north", "atis"]);
  });
  it("keeps the full and the short call sign apart", () => {
    sure(call("first-call", "hello"), "Cedar Valley Ground, Skyhawk 842 Bravo.", ["ground", "full"]);
    sure(call("first-call", "hello"), "Cedar Valley Ground, Skyhawk 42 Bravo.", ["ground", "short"]);
  });
  it("asks which call sign it was when the eight ran into the word before it", () => {
    for (const heard of ["sky hockey 42 bravo", "skyrocket for two bravo"]) {
      const { ask } = understand(call("no-tower", "base").phrases, `Birch Point traffic ${heard} turning left base runway 18 full stop Birch Point`);
      expect(ask?.toSorted(), heard).toEqual(["full", "short"]);
    }
  });
  it("hears a wrong runway as the wrong runway", () => {
    sure(call("landing", "land"), "Runway 13, cleared to land, Skyhawk 42 Bravo", ["runway13", "land", "short"]);
  });
  it("tells an airport name from a call to its traffic", () => {
    sure(call("no-tower", "clear"), "Birch Point traffic Skyhawk 842 Bravo clear of runway 18 Birch Point", ["traffic", "full", "clear", "end"]);
  });
  it("asks when two phrases fit about as well", () => {
    const { ask } = understand(call("landing", "pattern").phrases, "ft downwind runway 4 will report midfield skyhawk 42 bravo");
    expect(ask).not.toBeNull();
  });
  it("asks when much of the call fits nothing", () => {
    expect(understand(call("taxi", "taxi").phrases, "I would like a cheeseburger with extra onions please").ask).toBe("nothing");
    expect(understand(call("taxi", "taxi").phrases, "Runway 4 and then something completely different over there, Skyhawk 42 Bravo").ask).toBe("rest");
  });
  it("hears nothing in silence, and never invents a silent phrase", () => {
    expect(understand(call("taxi", "taxi").phrases, "")).toMatchObject({ ids: [], ask: "nothing" });
    expect(understand(call("goes-wrong", "not-for-you").phrases, "say nothing").ids).toEqual([]);
  });
  it("understands every example call in every mission", () => {
    for (const m of MISSIONS)
      for (const e of m.exchanges) {
        const said = e.model.map((id) => e.phrases.find((p) => p.id === id));
        if (said[0].silent) continue;
        expect(understand(e.phrases, said.map((p) => p.text).join(", ")), `${m.id} ${e.id}`).toMatchObject({ ids: e.model, ask: null });
      }
  });
});
