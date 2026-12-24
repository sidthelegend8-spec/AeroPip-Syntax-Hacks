import { lessonStates } from "./path";

/**
 * What each gate on a course's path shows.
 * `lit` marks every gate the yellow line has reached: finished lessons and the one to do now.
 */
export function gateRows(subject, progress, { isCurrentSubject, drafts = {} }) {
  const states = lessonStates(subject.lessonIds, progress.completedLessonIds, { isCurrentSubject });
  return subject.lessons.map((lesson, i) => {
    const { state } = states[i];
    const best = progress.lessons[lesson.id]?.bestAccuracy;
    const started = Boolean(drafts[lesson.id]);
    const name = lesson.isReview ? "Review" : `Lesson ${lesson.order}`;
    const status = { completed: "completed", current: started ? "in progress" : "up next", available: started ? "in progress" : "ready to start", locked: "locked" }[state];
    return {
      id: lesson.id,
      state,
      lit: state === "completed" || state === "current",
      sign: lesson.isReview ? "R" : String(lesson.order),
      title: lesson.title,
      note: `${lesson.estimatedMinutes} min${lesson.isReview ? ", whole course" : ""}${state === "available" ? `, ${status}` : ""}`,
      score: state === "completed" && best != null ? Math.round(best * 100) : null,
      action: started ? "Resume lesson" : "Start lesson",
      href: `/learn/${subject.id}/${lesson.id}`,
      label: `${name}: ${lesson.title}, ${status}`,
    };
  });
}
