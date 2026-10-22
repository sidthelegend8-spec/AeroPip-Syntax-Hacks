// Lesson unlocking along a subject's learning path. Lessons unlock in order: the first lesson is
// always open, and each later lesson opens once the one before it has been completed.

/**
 * @param {string[]} lessonIds subject lessons in order
 * @param {Set<string>} completed completed lesson ids
 * @param {{ isCurrentSubject?: boolean }} opts the subject the learner is focused on shows its
 *   next lesson as "current"; other subjects show theirs as "available"
 */
export function lessonStates(lessonIds, completed, { isCurrentSubject = true } = {}) {
  let foundNext = false;
  return lessonIds.map((id, i) => {
    if (completed.has(id)) return { id, state: "completed" };
    const unlocked = i === 0 || completed.has(lessonIds[i - 1]);
    if (unlocked && !foundNext) {
      foundNext = true;
      return { id, state: isCurrentSubject ? "current" : "available" };
    }
    return { id, state: unlocked ? "available" : "locked" };
  });
}

export function isLessonUnlocked(lessonIds, completed, lessonId) {
  const i = lessonIds.indexOf(lessonId);
  if (i === -1) return false;
  return i === 0 || completed.has(lessonId) || completed.has(lessonIds[i - 1]);
}

/** The subject to continue: the one with the most recent activity that still has lessons left. */
export function pickCurrentSubject(subjects, completed, lastActiveSubjectId) {
  const unfinished = subjects.filter((s) => s.lessonIds.some((id) => !completed.has(id)));
  if (unfinished.length === 0) return subjects[0]?.id ?? null;
  const last = unfinished.find((s) => s.id === lastActiveSubjectId);
  return (last ?? unfinished[0]).id;
}
