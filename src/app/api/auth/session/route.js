import { readSession, whenOn } from "@/lib/server/auth";
import { reply } from "@/lib/server/http";

/** Who is signed in: { user } or { user: null }. */
export async function GET(request) {
  return whenOn(async () => {
    const { user, cookies } = await readSession(request);
    return reply(200, { user }, cookies);
  });
}
