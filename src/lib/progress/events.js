import { z } from "@/lib/zod";
import { dayKey } from "./dates";

// Immutable activity events. Everything shown to the learner is derived from these.

const dayKeySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const base = {
  id: z.string().min(1),
  at: z.iso.datetime(),
  day: dayKeySchema,
};

// "preflight" is the daily question.
export const PRACTICE_MODES = ["subject", "lesson", "mixed", "review", "weak", "timed", "preflight"];

export const answerEventSchema = z.object({
  ...base,
  type: z.literal("answer.recorded"),
  questionId: z.string().min(1),
  lessonId: z.string().min(1),
  subjectId: z.string().min(1),
  conceptIds: z.array(z.string()),
  correct: z.boolean(),
  context: z.enum(["lesson", "practice", "review"]),
  sessionId: z.string().min(1),
  retry: z.boolean().default(false),
});

export const lessonCompletedSchema = z.object({
  ...base,
  type: z.literal("lesson.completed"),
  lessonId: z.string().min(1),
  subjectId: z.string().min(1),
  sessionId: z.string().min(1),
  correctFirstTry: z.number().int().min(0),
  total: z.number().int().min(0),
  accuracy: z.number().min(0).max(1),
  xp: z.number().int().min(0),
  firstCompletion: z.boolean(),
  goalAtTime: z.number().int().min(0),
});

export const practiceCompletedSchema = z.object({
  ...base,
  type: z.literal("practice.completed"),
  sessionId: z.string().min(1),
  mode: z.enum(PRACTICE_MODES),
  scope: z.object({ subjectId: z.string().optional(), lessonId: z.string().optional() }).default({}),
  total: z.number().int().min(0),
  correct: z.number().int().min(0),
  durationSec: z.number().int().min(0),
  timed: z.boolean(),
  timedOut: z.boolean().default(false),
  byConcept: z.record(z.string(), z.object({ correct: z.number().int(), total: z.number().int() })),
  byLesson: z.record(z.string(), z.object({ correct: z.number().int(), total: z.number().int() })).default({}),
  xp: z.number().int().min(0),
  goalAtTime: z.number().int().min(0),
});

export const eventSchema = z.discriminatedUnion("type", [
  answerEventSchema,
  lessonCompletedSchema,
  practiceCompletedSchema,
]);

export const DAILY_GOALS = [
  { xp: 10, label: "Pattern work", hint: "About one short lesson" },
  { xp: 20, label: "Local flight", hint: "One lesson and a little practice" },
  { xp: 30, label: "Cross-country", hint: "Two lessons" },
  { xp: 50, label: "Long haul", hint: "Several lessons and practice" },
];

export const profileSchema = z.object({
  version: z.literal(1),
  learnerId: z.string().min(1),
  displayName: z.string().trim().max(40).default(""),
  dailyGoal: z.union(DAILY_GOALS.map((g) => z.literal(g.xp))).default(20),
  timeZone: z.string().min(1),
  reminders: z.object({ dailyGoal: z.boolean(), streak: z.boolean() }).default({ dailyGoal: true, streak: true }),
  createdAt: z.iso.datetime(),
  onboarded: z.boolean().default(false),
});

export const draftSchema = z.object({
  sessionId: z.string().min(1),
  position: z.number().int().min(0),
  retryIds: z.array(z.string()),
  firstTry: z.record(z.string(), z.boolean()),
  startedAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export function newId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Stamp an event with id, time and the learner's local day key. */
export function stampEvent(type, payload, { now = new Date(), timeZone }) {
  return { id: newId(), type, at: now.toISOString(), day: dayKey(now, timeZone), ...payload };
}

export function newProfile({ now = new Date(), timeZone }) {
  return profileSchema.parse({
    version: 1,
    learnerId: `guest-${newId()}`,
    timeZone,
    createdAt: now.toISOString(),
  });
}
