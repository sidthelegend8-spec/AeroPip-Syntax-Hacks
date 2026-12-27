// The parts Flare may answer from: the lessons and the radio guide. Questions, answers and explanations are left out on
// purpose, so Flare never gives away an answer.

const isRecap = (step) => /^(how this review works|recap)/i.test(step.title);

function lessonParts(lesson) {
  const topics = lesson.concepts.map(({ id, label, description }) => ({ id: `${lesson.id}/topic/${id}`, lessonId: lesson.id, title: label, text: [description], topic: true }));
  const sections = lesson.steps
    .filter((step) => step.type === "concept" && !isRecap(step))
    .map((step) => {
      const example = step.callouts?.find((c) => c.kind === "example")?.text;
      const notes = (step.callouts ?? []).filter((c) => c.kind !== "example").map((c) => c.text);
      return { id: `${lesson.id}/${step.id}`, lessonId: lesson.id, title: step.title, text: step.body, ...(notes.length && { notes }), ...(example && { example }) };
    });
  return [...topics, ...sections];
}

/** `lessons` holds what is shown as the source of an answer, and `passages` the text it is found in. */
export function buildLibrary(lessons, guide) {
  return {
    lessons: Object.fromEntries([
      ...lessons.map((l) => [l.id, { title: l.title, from: "Lesson", href: `/lessons/${l.id}` }]),
      ...guide.map((g) => [`guide/${g.id}`, { title: g.title, from: `Radio guide, ${g.source}`, href: `/guide#${g.id}`, mission: g.mission }]),
    ]),
    passages: [...lessons.flatMap(lessonParts), ...guide.map((g) => ({ id: `guide/${g.id}`, lessonId: `guide/${g.id}`, title: g.title, text: g.text, brief: g.text[0], about: `radio ${g.asks}` }))],
  };
}
