import { endSession, readShownSession, whenOn } from "@/lib/server/auth";
import { run } from "@/lib/server/db";
import { isOurPage, reply } from "@/lib/server/http";
import { deleteAccount } from "@/lib/server/progress-db";

/** Deletes the signed-in account with everything it holds, for good. */
export async function DELETE(request) {
  if (!isOurPage(request)) return reply(403);
  return whenOn(async () => {
    const { user } = await readShownSession(request, { fresh: true });
    if (!user) return reply(401);
    await deleteAccount(run, user.id);
    return reply(204, null, await endSession(request));
  });
}
