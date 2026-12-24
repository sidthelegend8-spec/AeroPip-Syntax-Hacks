import "server-only";

// The reports inbox. Read reports in Neon, under Tables > reports.

const FIELDS = ["p_kind", "p_reason", "p_note", "p_about", "p_question", "p_question_id", "p_page", "p_device"];

/** Files one report. Resolves to "saved", or "busy" when too many have arrived. */
export async function saveReport(run, report) {
  const args = FIELDS.map((name, i) => `${name} => $${i + 1}::text`).join(", ");
  const [[row]] = await run([{ text: `select public.submit_report(${args}) as result`, params: FIELDS.map((name) => report[name]) }]);
  return row.result;
}

/** Deletes reports older than 12 months, as the Privacy Policy promises. Resolves to how many went. */
export async function clearOldReports(run) {
  const [rows] = await run([{ text: "delete from public.reports where sent_at < now() - interval '12 months' returning id", params: [] }]);
  return rows.length;
}
