import { z } from "@/lib/zod";
import { VISUAL_NAMES, targetsFor } from "./visuals";

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "use kebab-case ids");
const text = z.string().trim().min(1);

export const visualSchema = z.object({
  name: z.enum(VISUAL_NAMES),
  props: z.record(z.string(), z.unknown()).default({}),
  alt: z.string().min(12, "describe the visual for screen readers"),
});

export const calloutSchema = z.object({
  kind: z.enum(["example", "note", "simplified", "safety"]),
  title: text.optional(),
  text,
});

const optionSchema = z.object({
  id: slug,
  text,
  feedback: text.optional(), // why this option is wrong (or right)
});

const baseQuestion = {
  id: slug,
  conceptIds: z.array(slug).min(1),
  prompt: text,
  explanation: text,
  difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  visual: visualSchema.optional(),
};

const choiceFields = {
  options: z.array(optionSchema).min(2).max(5),
  answer: slug,
};

export const questionSchema = z
  .discriminatedUnion("format", [
    z.object({ ...baseQuestion, format: z.literal("multiple-choice"), ...choiceFields }),
    z.object({ ...baseQuestion, format: z.literal("scenario"), scenario: text, ...choiceFields }),
    z.object({
      ...baseQuestion,
      format: z.literal("image-choice"),
      visual: visualSchema,
      ...choiceFields,
    }),
    z.object({ ...baseQuestion, format: z.literal("true-false"), answer: z.boolean() }),
    z.object({
      ...baseQuestion,
      format: z.literal("match"),
      pairs: z.array(z.object({ id: slug, term: text, definition: text })).min(3).max(5),
    }),
    z.object({ ...baseQuestion, format: z.literal("identify"), visual: visualSchema, answer: slug }),
    z.object({
      ...baseQuestion,
      format: z.literal("order"),
      items: z.array(z.object({ id: slug, text })).min(3).max(6), // listed in the correct order
    }),
    z.object({
      ...baseQuestion,
      format: z.literal("numeric"),
      answer: z.number(),
      tolerance: z.number().min(0),
      unit: text,
      given: z.array(z.object({ label: text, value: text })).optional(),
    }),
  ])
  .superRefine((q, ctx) => {
    if ("options" in q) {
      const ids = q.options.map((o) => o.id);
      if (!ids.includes(q.answer)) ctx.addIssue({ code: "custom", message: `answer "${q.answer}" is not an option` });
      if (new Set(ids).size !== ids.length) ctx.addIssue({ code: "custom", message: "duplicate option ids" });
    }
    if (q.format === "identify" && !targetsFor(q.visual.name).includes(q.answer)) {
      ctx.addIssue({ code: "custom", message: `"${q.answer}" is not a target of ${q.visual.name}` });
    }
    if (q.format === "match" && new Set(q.pairs.map((p) => p.id)).size !== q.pairs.length) {
      ctx.addIssue({ code: "custom", message: "duplicate pair ids" });
    }
  });

export const stepSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("concept"),
    id: slug,
    title: text,
    body: z.array(text).min(1).max(4),
    visual: visualSchema.optional(),
    callouts: z.array(calloutSchema).optional(),
  }),
  z.object({ type: z.literal("question"), question: questionSchema }),
  z.object({
    type: z.literal("interactive"),
    id: slug,
    title: text,
    widget: z.enum(["four-forces", "route-planner", "airspace-explorer", "metar-decoder", "load-and-balance-lab", "radio-practice"]),
    body: z.array(text).min(1).max(3),
  }),
]);

export const referenceSchema = z.object({
  title: text,
  docId: text.optional(),
  section: text.optional(),
  url: z.url(),
});

export const lessonSchema = z.object({
  id: slug,
  subjectId: slug,
  order: z.number().int().positive(),
  title: text,
  summary: text,
  objective: text,
  estimatedMinutes: z.number().int().min(2).max(20),
  isReview: z.boolean().default(false),
  concepts: z.array(z.object({ id: slug, label: text, description: text })),
  references: z.array(referenceSchema).min(1),
  steps: z.array(stepSchema).min(4),
  practiceQuestions: z.array(questionSchema).default([]),
});

export const subjectSchema = z.object({
  id: slug,
  title: text,
  shortTitle: text,
  tagline: text,
  description: text,
  outcomes: z.array(text).min(3),
  icon: z.enum(["plane", "compass", "layers", "cloud-sun", "scale"]),
  lessons: z.array(lessonSchema).min(1),
});
