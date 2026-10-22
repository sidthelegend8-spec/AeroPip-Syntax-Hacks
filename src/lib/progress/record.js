import { stampEvent } from "./events";
import { lessonXp, practiceXp } from "./xp";

// Builders for new events. They compute XP from the existing log so rewards are consistent
// wherever an event is recorded.

export function buildAnswerEvent(input, ctx) {
  return stampEvent(
    "answer.recorded",
    {
      questionId: input.questionId,
      lessonId: input.lessonId,
      subjectId: input.subjectId,
      conceptIds: input.conceptIds,
      correct: Boolean(input.correct),
      context: input.context,
      sessionId: input.sessionId,
      retry: Boolean(input.retry),
    },
    ctx,
  );
}

export function buildLessonCompletedEvent(events, input, ctx) {
  const event = stampEvent(
    "lesson.completed",
    {
      lessonId: input.lessonId,
      subjectId: input.subjectId,
      sessionId: input.sessionId,
      correctFirstTry: input.correctFirstTry,
      total: input.total,
      accuracy: input.total ? input.correctFirstTry / input.total : 1,
      goalAtTime: ctx.dailyGoal,
    },
    ctx,
  );
  const { xp, firstCompletion } = lessonXp({ lessonId: input.lessonId, accuracy: event.accuracy, day: event.day }, events);
  return { ...event, xp, firstCompletion };
}

export function buildPracticeCompletedEvent(events, input, ctx) {
  const event = stampEvent(
    "practice.completed",
    {
      sessionId: input.sessionId,
      mode: input.mode,
      scope: input.scope ?? {},
      total: input.total,
      correct: input.correct,
      durationSec: Math.max(0, Math.round(input.durationSec)),
      timed: Boolean(input.timed),
      timedOut: Boolean(input.timedOut),
      byConcept: input.byConcept ?? {},
      byLesson: input.byLesson ?? {},
      goalAtTime: ctx.dailyGoal,
    },
    ctx,
  );
  const xp = practiceXp({ mode: input.mode, total: input.total, correct: input.correct, day: event.day }, events);
  return { ...event, xp };
}
