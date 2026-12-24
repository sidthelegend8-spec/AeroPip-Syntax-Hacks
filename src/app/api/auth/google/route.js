import { startGoogle, whenOn } from "@/lib/server/auth";
import { isOurPage, reply } from "@/lib/server/http";

/** Starts Google sign-in: answers with the Google page to open. */
export async function POST(request) {
  if (!isOurPage(request)) return reply(403);
  return whenOn(async () => {
    const { url, cookies } = await startGoogle(request);
    return reply(200, { url }, cookies);
  });
}
