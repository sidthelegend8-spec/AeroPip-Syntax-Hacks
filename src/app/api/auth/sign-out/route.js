import { endSession, whenOn } from "@/lib/server/auth";
import { isOurPage, reply } from "@/lib/server/http";

/** Signs out on this device. Other devices stay signed in. */
export async function POST(request) {
  if (!isOurPage(request)) return reply(403);
  return whenOn(async () => reply(204, null, await endSession(request)));
}
