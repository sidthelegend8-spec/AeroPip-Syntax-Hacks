import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Button } from "../Button";
import { TaxiBar } from "../TaxiBar";

const html = (element) => renderToStaticMarkup(element);

describe("the lesson progress bar", () => {
  it("tells screen readers how far along it is, and never more than the end", () => {
    expect(html(<TaxiBar value={3} max={9} label="Lesson progress" />)).toMatch(/role="progressbar" aria-label="Lesson progress" aria-valuemin="0" aria-valuemax="9" aria-valuenow="3"/);
    expect(html(<TaxiBar value={12} max={9} label="x" />)).toContain('aria-valuenow="9"');
    expect(html(<TaxiBar value={0} max={0} label="x" />)).toContain("--share:0");
  });

  it("draws every stage of Pip", () => {
    for (let stage = 0; stage < 8; stage += 1) expect(html(<TaxiBar value={1} max={2} label="x" stage={stage} />)).toMatch(/<(path|circle|ellipse|rect)/);
  });
});

describe("a button that is working", () => {
  const button = (status) => html(<Button type="submit" status={status} labels={["Sending", "Sent"]}>Send report</Button>);

  it("says what it is doing and can't send twice", () => {
    expect(button()).toMatch(/type="submit".*Send report/);
    expect(button("working")).toMatch(/type="button" aria-disabled="true".*Sending/);
    expect(button("done")).toMatch(/type="button".*Sent</);
  });
});
