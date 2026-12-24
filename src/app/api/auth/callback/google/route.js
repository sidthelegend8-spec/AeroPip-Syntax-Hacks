import { finishGoogle } from "@/lib/server/auth";
import { redirect } from "@/lib/server/http";

/** Google sends the learner back here. The cookie set when they started is what proves it is the same browser. */
export async function GET(request) {
  const { url, cookies } = await finishGoogle(request);
  return redirect(url, cookies);
}
