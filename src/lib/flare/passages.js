// The lesson sections Flare may answer from. Questions, answers and explanations are left out on purpose.

const isRecap = (step) => /^(how this review works|recap)/i.test(step.title);

/**
 * @param {object[]} subjects from "@/content"
 * @param {Record<string, string>} updated day each lesson last changed, by "<course>/<lesson>"
 */
export function buildLibrary(subjects, updated) {
  const lessons = {};
  const passages = [];
  for (const subject of subjects) {
    for (const lesson of subject.lessons) {
      lessons[lesson.id] = { title: lesson.title, course: subject.title, subjectId: subject.id, updated: updated[`${subject.id}/${lesson.id}`] };
      for (const concept of lesson.concepts) passages.push({ id: `${lesson.id}/topic/${concept.id}`, lessonId: lesson.id, title: concept.label, text: [concept.description], topic: true });
      for (const step of lesson.steps) {
        if (step.type !== "concept" || isRecap(step)) continue;
        const example = step.callouts?.find((c) => c.kind === "example")?.text;
        const notes = (step.callouts ?? []).filter((c) => c.kind !== "example").map((c) => c.text);
        passages.push({ id: `${lesson.id}/${step.id}`, lessonId: lesson.id, title: step.title, text: step.body, ...(notes.length && { notes }), ...(example && { example }) });
      }
    }
  }
  return { lessons, passages };
}
