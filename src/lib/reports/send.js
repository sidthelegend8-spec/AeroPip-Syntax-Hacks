/** Sends one report from the browser. Resolves to "sent", "busy" or "failed"; it never throws. */
export async function sendReport(report) {
  try {
    const res = await fetch("/api/report", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...report, screen: { width: Math.round(window.innerWidth), height: Math.round(window.innerHeight) } }),
    });
    if (res.status === 429) return "busy";
    return res.status === 201 ? "sent" : "failed";
  } catch {
    return "failed";
  }
}
