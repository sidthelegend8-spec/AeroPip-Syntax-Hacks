import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { getSubjects } from "@/content";
import { VISUALS } from "@/content/visuals";
import { Diagram } from "../index";

function visualsIn(lesson) {
  const out = [];
  const add = (v, where) => v && out.push({ v, where });
  for (const step of lesson.steps) {
    if (step.type === "concept") add(step.visual, step.id);
    if (step.type === "question") add(step.question.visual, step.question.id);
  }
  for (const q of lesson.practiceQuestions) add(q.visual, q.id);
  return out;
}

const all = getSubjects().flatMap((s) => s.lessons.flatMap((l) => visualsIn(l)));

describe("visuals used in lessons", () => {
  it("only use props the registry documents", () => {
    const bad = all.flatMap(({ v, where }) =>
      Object.keys(v.props).filter((k) => !(k in VISUALS[v.name].props)).map((k) => `${where}: ${v.name}.${k}`),
    );
    expect(bad).toEqual([]);
  });

  it("render without NaN", () => {
    const bad = all.filter(({ v }) => renderToStaticMarkup(<Diagram name={v.name} props={v.props} alt={v.alt} />).includes("NaN"));
    expect(bad.map((b) => b.where)).toEqual([]);
  });
});
