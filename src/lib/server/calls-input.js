import "server-only";
import { z } from "@/lib/zod";
import { CALL_HOURS } from "@/lib/calls/hours";
import { safeTimeZone } from "@/lib/progress/dates";
import { isBrowserKeys, isPushService } from "./push";

// Checks what a browser sends when calls are turned on or off.

const callsSchema = z
  .object({
    endpoint: z.string().max(1000).refine(isPushService),
    p256dh: z.string().max(100),
    auth: z.string().max(40),
    hour: z.union(CALL_HOURS.map((h) => z.literal(h.hour))),
    // A name such as America/Los_Angeles. Postgres reads offsets such as +05:00 the other way round.
    timeZone: z.string().max(64).regex(/^[A-Za-z]/).refine((name) => safeTimeZone(name) === name),
    lastDay: z.iso.date(),
  })
  .refine(isBrowserKeys);
const endpointSchema = z.object({ endpoint: z.string().min(1).max(1000) });

const read = (schema) => (body) => schema.safeParse(body).data ?? null;
export const readCalls = read(callsSchema);
export const readEndpoint = read(endpointSchema);
