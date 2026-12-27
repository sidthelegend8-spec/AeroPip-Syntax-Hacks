import lessons from "./lessons/performance";

/** The ten lessons, in order. */
export const LESSONS = lessons;
export const lessonById = (id) => LESSONS.find((lesson) => lesson.id === id);
export const questionsOf = (lesson) => lesson.steps.filter((step) => step.type === "question").map((step) => step.question);

/** What each question is about: { [topic id]: { label, lessonId } } */
export const TOPICS = Object.fromEntries(LESSONS.flatMap((lesson) => lesson.concepts.map(({ id, label }) => [id, { label, lessonId: lesson.id }])));
