import { connection } from "next/server";
import { clearOldCalls } from "@/lib/server/calls-db";
import { run } from "@/lib/server/db";
import { isTimer, reply } from "@/lib/server/http";
import { clearOldSignIns } from "@/lib/server/progress-db";
import { clearOldReports } from "@/lib/server/reports-db";

/**
 * Vercel calls this once a week (see vercel.json). It deletes reports older than 12 months, sign-ins that ran out and
 * browsers Pip stopped calling, as the Privacy Policy promises. Anyone can open it, but Vercel's network keeps the answer
 * for a day, so opening it over and over doesn't keep the database awake and use up its monthly allowance.
 */
export async function GET(request) {
  await connection(); // never at build time
  // With any of these, a request would get past the kept answer. Only Vercel's timer may, which sends its secret.
  const { search } = new URL(request.url);
  const sent = request.headers.get("authorization");
  if (!isTimer(request) && (search || sent !== null || request.headers.has("range"))) return reply(400);
  try {
    await clearOldReports(run);
    await clearOldSignIns(run);
    await clearOldCalls(run);
    return new Response("Done", { headers: { "cache-control": "public, max-age=0, s-maxage=86400" } });
  } catch (error) {
    console.error(error.message);
    return reply(503);
  }
}
