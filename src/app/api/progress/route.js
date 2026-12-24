import { forLearner } from "@/lib/server/auth";
import { run } from "@/lib/server/db";
import { isOurPage, readJson, reply } from "@/lib/server/http";
import { readProgress, resetProgress, writeProgress } from "@/lib/server/progress-db";
import { readChanges, sinceSchema } from "@/lib/server/progress-input";

const MAX_BODY = 1_000_000; // characters; 200 ordinary events are under 100,000

/** The signed-in learner's settings, half-finished lessons, and every event after `since`. */
export async function GET(request) {
  const since = sinceSchema.safeParse(new URL(request.url).searchParams.get("since") ?? 0);
  if (!since.success) return reply(400);
  return forLearner(request, (userId) => readProgress(run, userId, since.data));
}

/** Saves what one device has to send, then answers like GET, so one request brings both sides up to date. */
export async function POST(request) {
  if (!isOurPage(request)) return reply(403);
  const { body, refused } = await readJson(request, MAX_BODY);
  if (refused) return reply(refused);
  const changes = readChanges(body);
  if (!changes) return reply(400);
  const { since, rejected, ...saved } = changes;
  return forLearner(request, async (userId) => {
    const { full } = await writeProgress(run, userId, saved);
    return { ...(await readProgress(run, userId, since)), full, rejected };
  });
}

/** Deletes all of the learner's progress. The account stays. */
export async function DELETE(request) {
  if (!isOurPage(request)) return reply(403);
  return forLearner(request, (userId) => resetProgress(run, userId));
}
