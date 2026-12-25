import "server-only";
import { z } from "@/lib/zod";
import { draftSchema, eventSchema, profileSchema } from "@/lib/progress/events";
import { MAX_EVENT_XP } from "@/lib/progress/xp";
import { LIMITS } from "./progress-db";

// Checks what a browser wants to save, with the same rules the browser itself uses, plus sizes.

const MAX_JSON = 7000; // characters; the tables allow 8,000 bytes
const small = (value) => JSON.stringify(value).length <= MAX_JSON && Buffer.byteLength(JSON.stringify(value)) <= MAX_JSON;
const id = z.string().min(1).max(80);

export const sinceSchema = z.coerce.number().int().min(0).max(Number.MAX_SAFE_INTEGER);

const savedEvent = eventSchema.refine((e) => e.id.length <= 80 && (e.xp ?? 0) <= MAX_EVENT_XP && small(e));
const savedProfile = profileSchema.omit({ learnerId: true }).extend({ timeZone: z.string().min(1).max(64) });

const changesSchema = z.object({
  since: sinceSchema.default(0),
  events: z.array(z.unknown()).max(LIMITS.eventsPerRequest).default([]),
  profile: savedProfile.nullish(),
  profileAt: z.iso.datetime().nullish(),
  drafts: z.array(z.object({ lessonId: id, at: z.iso.datetime(), draft: draftSchema.refine(small).nullable() })).max(100).default([]),
});

/**
 * Resolves to null when the request makes no sense. Events are checked one at a time: a bad one is listed in
 * `rejected` and the rest are kept, so it can't hold up everything after it.
 */
export function readChanges(body) {
  const parsed = changesSchema.safeParse(body);
  if (!parsed.success) return null;
  const { events: sent, profile, profileAt, ...rest } = parsed.data;
  const events = [];
  const rejected = [];
  for (const event of sent) {
    const result = savedEvent.safeParse(event);
    if (result.success) events.push(result.data);
    else if (typeof event?.id === "string") rejected.push(event.id);
  }
  return { ...rest, events, rejected, profile: profileAt ? profile : null, profileAt };
}
