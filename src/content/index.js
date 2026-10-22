import { SUBJECT_DEFINITIONS } from "./subjects";

// Content access for server components. Client components receive what they need as props
// (a lesson, the light catalog, or the question pool) so full content is not bundled everywhere.

const lessonsOf = (subject) =>
  subject.lessons.map((l) => ({ ...l, isReview: l.isReview ?? false, practiceQuestions: l.practiceQuestions ?? [] }));

export const SUBJECTS = SUBJECT_DEFINITIONS.map((s) => ({ ...s, lessons: lessonsOf(s) }));

export function getSubjects() {
  return SUBJECTS;
}

export function getSubject(subjectId) {
  return SUBJECTS.find((s) => s.id === subjectId) ?? null;
}

export function getLesson(subjectId, lessonId) {
  return getSubject(subjectId)?.lessons.find((l) => l.id === lessonId) ?? null;
}

export function getNextLesson(subjectId, lessonId) {
  const lessons = getSubject(subjectId)?.lessons ?? [];
  const i = lessons.findIndex((l) => l.id === lessonId);
  return i >= 0 ? (lessons[i + 1] ?? null) : null;
}

export function lessonQuestions(lesson) {
  return lesson.steps.filter((s) => s.type === "question").map((s) => s.question);
}

/** Every question with its lesson and subject, for practice sessions. */
export function getQuestionPool() {
  return SUBJECTS.flatMap((subject) =>
    subject.lessons.flatMap((lesson) =>
      [...lessonQuestions(lesson), ...lesson.practiceQuestions].map((question) => ({
        question,
        lessonId: lesson.id,
        subjectId: subject.id,
      })),
    ),
  );
}

/** Light, serialisable description of the curriculum for client components and the progress engine. */
export function getCatalog() {
  const subjects = SUBJECTS.map((s) => ({
    id: s.id,
    title: s.title,
    shortTitle: s.shortTitle,
    tagline: s.tagline,
    icon: s.icon,
    lessonIds: s.lessons.map((l) => l.id),
    conceptIds: s.lessons.flatMap((l) => l.concepts.map((c) => c.id)),
    lessons: s.lessons.map((l) => ({
      id: l.id,
      order: l.order,
      title: l.title,
      summary: l.summary,
      objective: l.objective,
      estimatedMinutes: l.estimatedMinutes,
      isReview: l.isReview,
      questionCount: lessonQuestions(l).length,
      practiceCount: lessonQuestions(l).length + l.practiceQuestions.length,
      concepts: l.concepts.map((c) => ({ id: c.id, label: c.label })),
    })),
  }));
  const concepts = {};
  for (const s of subjects) {
    for (const l of s.lessons) {
      for (const c of l.concepts) concepts[c.id] = { label: c.label, lessonId: l.id, subjectId: s.id };
    }
  }
  return { subjects, concepts };
}

export function lessonPath(subjectId, lessonId) {
  return `/learn/${subjectId}/${lessonId}`;
}
