import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { GatePath } from "../GatePath";

const lesson = (order) => ({ id: `l${order}`, order, title: `Title ${order}`, estimatedMinutes: 6 });
const subject = { id: "s", lessons: [lesson(1), lesson(2), lesson(3)], lessonIds: ["l1", "l2", "l3"] };
const progress = { completedLessonIds: new Set(["l1"]), lessons: { l1: { bestAccuracy: 0.8 } } };
const draw = (props) => renderToStaticMarkup(<GatePath subject={subject} progress={progress} isCurrentSubject drafts={{}} {...props} />);

describe("the Gates path", () => {
  it("links every open lesson and no locked one", () => {
    const html = draw();
    expect(html).toContain('href="/learn/s/l1"');
    expect(html).toContain('href="/learn/s/l2"');
    expect(html).not.toContain('href="/learn/s/l3"');
    expect(html).toContain("Title 3");
  });

  it("says out loud what to do next and which lessons are locked", () => {
    const html = draw();
    expect(html).toContain('aria-label="Start lesson: Lesson 2: Title 2, up next"');
    expect(html).toContain("Locked. Complete the lesson before it to open it.");
    expect(draw({ drafts: { l2: {} } })).toContain("Resume lesson");
  });

  it("is still when it is first drawn; only a newly reached gate moves", () => {
    expect(draw()).not.toMatch(/animate-gate/);
  });
});
