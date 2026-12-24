import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { OptionButton } from "../ChoiceQuestion";

const html = (element) => renderToStaticMarkup(element);

describe("answer keys", () => {
  const key = (state) => html(<OptionButton index={0} state={state} selected={state !== "idle"} disabled={false} onClick={() => {}}>Lift</OptionButton>);

  it("shows the number until it is checked, then a tick or a cross", () => {
    expect(key("idle")).toContain(">1<");
    expect(key("selected")).toContain(">1<");
    for (const state of ["correct", "missed", "wrong"]) expect(key(state)).toContain("animate-tick");
  });

  it("says in words which answer was right, so color is not the only sign", () => {
    for (const state of ["correct", "missed"]) expect(key(state)).toMatch(/sr-only[^>]*>[^<]*[Cc]orrect/);
  });
});
