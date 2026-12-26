import { run } from "@/lib/server/db";
import { deleteCalls, saveCalls } from "@/lib/server/calls-db";
import { readCalls, readEndpoint } from "@/lib/server/calls-input";
import { isOurPage, readJson, reply } from "@/lib/server/http";
import { callsAreOn } from "@/lib/server/send-calls";

const MAX_BODY = 3000; // characters; a push address is at most 1000
const ANSWERS = { saved: 204, refused: 400, busy: 429 };

/** Reads and checks the request, then does `work`. Nobody has to be signed in: a push address is a secret of its own. */
async function answer(request, read, work) {
  if (!isOurPage(request)) return reply(403);
  const { body, refused } = await readJson(request, MAX_BODY);
  if (refused) return reply(refused);
  const input = read(body);
  if (!input) return reply(400);
  try {
    return reply(await work(input));
  } catch (error) {
    console.error(error.message);
    return reply(503);
  }
}

/** Turns calls on for this browser, or brings its choices and last study day up to date. */
export async function POST(request) {
  if (!callsAreOn()) return reply(404);
  return answer(request, readCalls, async (browser) => ANSWERS[await saveCalls(run, browser)]);
}

/** Turns calls off for this browser. */
export async function DELETE(request) {
  return answer(request, readEndpoint, async ({ endpoint }) => {
    await deleteCalls(run, [endpoint]);
    return 204;
  });
}
