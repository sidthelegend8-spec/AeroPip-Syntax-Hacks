import { readReport } from "@/lib/reports/report";
import { run } from "@/lib/server/db";
import { isOurPage, readJson, reply } from "@/lib/server/http";
import { saveReport } from "@/lib/server/reports-db";

const MAX_BODY = 8000; // characters; a real report is far smaller

export async function POST(request) {
  if (!isOurPage(request)) return reply(403);
  const { body, refused } = await readJson(request, MAX_BODY);
  if (refused) return reply(refused);
  const report = readReport(body, request.headers.get("user-agent") ?? "");
  if (!report) return reply(400);

  try {
    return reply((await saveReport(run, report)) === "saved" ? 201 : 429);
  } catch (error) {
    console.error(error.message);
    return reply(503);
  }
}
