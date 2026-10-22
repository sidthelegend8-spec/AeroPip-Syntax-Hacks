// The review queue holds questions the learner missed. A question leaves the queue only when it is
// answered correctly in a different session from its most recent miss, so an immediate in-lesson
// retry does not count as having learned it.

export function reviewLedger(events) {
  const open = new Map();
  const clears = [];
  for (const e of events) {
    if (e.type !== "answer.recorded") continue;
    if (!e.correct) {
      open.set(e.questionId, {
        questionId: e.questionId,
        lessonId: e.lessonId,
        subjectId: e.subjectId,
        conceptIds: e.conceptIds,
        missedAt: e.at,
        missedSession: e.sessionId,
      });
    } else {
      const item = open.get(e.questionId);
      if (item && item.missedSession !== e.sessionId) {
        open.delete(e.questionId);
        clears.push({ questionId: e.questionId, at: e.at });
      }
    }
  }
  const queue = [...open.values()].sort((a, b) => (a.missedAt < b.missedAt ? 1 : -1));
  return { queue, clears };
}
