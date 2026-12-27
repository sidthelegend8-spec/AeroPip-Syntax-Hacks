import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { Finished } from "../Lesson";

const draw = (props) => renderToStaticMarkup(<Finished score={{ right: 4, tried: 5 }} onPractice={() => {}} {...props} />);
const next = { id: "density-altitude", title: "Density Altitude" };

it("offers the practice questions first, then the next lesson", () => {
  const page = draw({ practice: 8, next });
  expect(page).toContain("Lesson finished");
  expect(page).toContain("8 practice questions");
  expect(page).toContain("Next: Density Altitude");
});

it("offers no practice questions after them, or in a lesson that has none, like the review at the end", () => {
  expect(draw({ extra: true, practice: 8, next })).not.toContain("practice questions");
  const review = draw({ practice: 0 });
  expect(review).not.toContain("practice questions");
  expect(review).toContain("See my debrief");
  expect(review).not.toContain("Next:");
});
