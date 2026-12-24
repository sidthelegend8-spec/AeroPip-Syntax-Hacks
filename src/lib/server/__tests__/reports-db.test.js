import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { clearOldReports, saveReport } from "../reports-db";
import { createTestDb } from "./test-db";

const report = {
  p_kind: "bug", p_reason: "Something is broken", p_note: "The slider is stuck", p_about: "Four forces lab",
  p_question: null, p_question_id: null, p_page: "/lab/four-forces", p_device: "Safari on iPhone",
};
let db;
beforeAll(async () => {
  db = await createTestDb();
});
beforeEach(async () => {
  await db.clear();
});

describe("reports", () => {
  it("files a report with every detail in the right column", async () => {
    expect(await saveReport(db.run, report)).toBe("saved");
    const { rows } = await db.pg.query("select kind, reason, note, about, question, question_id, page, device, status from reports");
    expect(rows).toEqual([
      { kind: "bug", reason: "Something is broken", note: "The slider is stuck", about: "Four forces lab", question: null, question_id: null, page: "/lab/four-forces", device: "Safari on iPhone", status: "new" },
    ]);
  });

  it("stops at 60 in ten minutes", async () => {
    for (let i = 0; i < 60; i += 1) expect(await saveReport(db.run, report)).toBe("saved");
    expect(await saveReport(db.run, report)).toBe("busy");
    await db.pg.query("update reports set sent_at = now() - interval '11 minutes'");
    expect(await saveReport(db.run, report)).toBe("saved");
  });

  it("stops at 500 in a day", async () => {
    await db.pg.query("insert into reports (kind, reason, about, page, sent_at) select 'bug', 'x', 'x', '/', now() - interval '2 hours' from generate_series(1, 500)");
    expect(await saveReport(db.run, report)).toBe("busy");
  });

  it("deletes only what is older than 12 months, as the Privacy Policy promises", async () => {
    await db.pg.query("insert into reports (kind, reason, about, page, sent_at) values ('bug', 'old', 'x', '/', now() - interval '367 days'), ('bug', 'recent', 'x', '/', now() - interval '360 days')");
    expect(await clearOldReports(db.run)).toBe(1);
    expect((await db.pg.query("select reason from reports")).rows).toEqual([{ reason: "recent" }]);
  });
});
