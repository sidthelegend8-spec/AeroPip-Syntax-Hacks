import { connection } from "next/server";
import { run } from "@/lib/server/db";
import { reply } from "@/lib/server/http";
import { clearOldSignIns } from "@/lib/server/progress-db";
import { clearOldReports } from "@/lib/server/reports-db";

/**
 * Vercel calls this once a week (see vercel.json). It deletes reports older than 12 months and sign-ins that
 * ran out, as the Privacy Policy promises. It takes no input and does nothing else, so it is safe for anyone to open.
 */
export async function GET() {
  await connection(); // run on every call, never at build time
  try {
    await clearOldReports(run);
    await clearOldSignIns(run);
    return reply(204);
  } catch (error) {
    console.error(error.message);
    return reply(503);
  }
}
