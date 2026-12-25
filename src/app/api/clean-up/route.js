import { connection } from "next/server";
import { run } from "@/lib/server/db";
import { reply } from "@/lib/server/http";
import { clearOldSignIns } from "@/lib/server/progress-db";
import { clearOldReports } from "@/lib/server/reports-db";

/**
 * Vercel calls this once a week (see vercel.json). It deletes reports older than 12 months and sign-ins that
 * ran out, as the Privacy Policy promises. Anyone can open it, but Vercel's network keeps the answer for a day, so
 * opening it over and over doesn't keep the database awake and use up its monthly allowance.
 */
export async function GET(request) {
  await connection(); // never at build time
  // With any of these, a request would get past the kept answer. Vercel sends none of them, unless the project is given a
  // CRON_SECRET: then its timer sends that, and is let through.
  const { search } = new URL(request.url);
  const sent = request.headers.get("authorization");
  const isTimer = Boolean(process.env.CRON_SECRET) && sent === `Bearer ${process.env.CRON_SECRET}`;
  if (!isTimer && (search || sent !== null || request.headers.has("range"))) return reply(400);
  try {
    await clearOldReports(run);
    await clearOldSignIns(run);
    return new Response("Done", { headers: { "cache-control": "public, max-age=0, s-maxage=86400" } });
  } catch (error) {
    console.error(error.message);
    return reply(503);
  }
}
