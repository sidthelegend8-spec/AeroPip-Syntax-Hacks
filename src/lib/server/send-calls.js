import "server-only";
import { LAST_CALL, callFor } from "@/lib/calls/messages";
import { deleteCalls, takeDueCalls } from "./calls-db";
import { sendPush } from "./push";

// CALLS_SECRET signs every call. With it, anybody holding a learner's push address could call them as Pip.

const BATCH = 100;
const STOP_AFTER_MS = 40_000; // the route may run for a minute

/** The feature is on once the secret is set. */
export const callsAreOn = () => Boolean(process.env.CALLS_SECRET);

/** Calls everyone who is due. Whoever doesn't fit in this run is called by the next one. */
export async function sendDueCalls(run) {
  const started = performance.now();
  const total = { sent: 0, gone: 0, failed: 0 };
  let due;
  do {
    due = await takeDueCalls(run, { now: new Date(), limit: BATCH });
    const results = await Promise.all(due.map((to) => sendPush(to, callFor(to.daysAway), { secret: process.env.CALLS_SECRET, seconds: to.seconds })));
    for (const result of results) total[result] += 1;
    const over = due.filter((to, i) => results[i] === "gone" || to.daysAway === LAST_CALL).map((to) => to.endpoint);
    if (over.length > 0) await deleteCalls(run, over);
  } while (due.length === BATCH && performance.now() - started < STOP_AFTER_MS);
  return total;
}
