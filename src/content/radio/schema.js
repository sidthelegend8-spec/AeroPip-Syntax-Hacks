import { z } from "@/lib/zod";
import { SCENES } from "@/lib/radio/scenes";

const text = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9-]+$/);

const exchangeSchema = z.strictObject({
  id: slug,
  scene: z.enum(Object.keys(SCENES)),
  situation: text,
  hear: z.array(slug),
  task: text,
  phrases: z.array(z.strictObject({ id: slug, text, silent: z.literal(true).optional() })).min(4).max(8),
  opens: z.strictObject({ id: slug, why: text }).optional(),
  closes: z.strictObject({ id: slug, why: text }).optional(),
  needs: z.array(z.strictObject({ key: slug, any: z.array(slug).min(1), ok: text, missing: text, reply: slug.optional() })).min(1),
  helps: z.array(z.strictObject({ key: slug.optional(), any: z.array(slug).min(1), ok: text, missing: text.optional() })),
  wrong: z.array(z.strictObject({ id: slug, why: text, covers: slug.optional(), reply: slug.optional() })),
  extras: z.array(z.strictObject({ id: slug, why: text })),
  model: z.array(slug).min(1),
  success: slug.nullable(),
  successNote: text.optional(),
  failNote: text.optional(),
  source: text,
});

export const missionSchema = z.strictObject({
  id: slug,
  title: text,
  place: text,
  summary: text,
  exchanges: z.array(exchangeSchema).min(4),
});

export const linesSchema = z.record(slug, z.strictObject({ who: text, text }));
