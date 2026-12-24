import { finishGoogle, readSession, whenOn } from "@/lib/server/auth";
import { isOurPage, readJson, reply } from "@/lib/server/http";

/** Who is signed in: { user } or { user: null }. */
export async function GET(request) {
  return whenOn(async () => {
    const { user, cookies } = await readSession(request);
    return reply(200, { user }, cookies);
  });
}

/** Finishes sign-in after the learner comes back from Google. */
export async function POST(request) {
  if (!isOurPage(request)) return reply(403);
  const { body, refused } = await readJson(request, 2000);
  if (refused) return reply(refused);
  const verifier = body?.verifier;
  if (typeof verifier !== "string" || verifier.length < 1 || verifier.length > 500) return reply(400);
  return whenOn(async () => {
    const { user, cookies } = await finishGoogle(request, verifier);
    return reply(200, { user }, cookies);
  });
}
