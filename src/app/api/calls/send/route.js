import { connection } from "next/server";
import { run } from "@/lib/server/db";
import { isTimer, reply } from "@/lib/server/http";
import { callsAreOn, sendDueCalls } from "@/lib/server/send-calls";

export const maxDuration = 60; // seconds

/**
 * Vercel calls this in every hour of the day: 24 timers in vercel.json, because each may run only once a day on the free
 * plan. A run that is missed or repeated does no harm: the next one catches up, and nobody is called twice in a day.
 */
export async function GET(request) {
  await connection(); // never at build time
  if (!isTimer(request)) return reply(401);
  if (!callsAreOn()) return reply(204);
  try {
    const total = await sendDueCalls(run);
    if (total.failed > 0) console.error(`${total.failed} calls failed, ${total.sent} sent`);
    return reply(200, total);
  } catch (error) {
    console.error(error.message);
    return reply(503);
  }
}
