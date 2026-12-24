import { describe, expect, it } from "vitest";
import { getQuestionPool } from "@/content";
import { LABS } from "@/components/lab/labs";
import { NOTE_LIMIT, REPORT_FORMS } from "../forms";
import { describeDevice, describePage, readReport } from "../report";

const { question, lessonId } = getQuestionPool()[0];
const bug = { kind: "bug", reason: "broken", note: "", page: "/learn/flight-fundamentals/four-forces-of-flight", screen: { width: 390, height: 844 } };
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1";

describe("report choices", () => {
  it("offers a short list for each kind, ending with something else that needs a note", () => {
    expect(Object.keys(REPORT_FORMS)).toEqual(["question", "bug", "idea"]);
    for (const form of Object.values(REPORT_FORMS)) {
      expect(form.reasons.length).toBeGreaterThanOrEqual(4);
      expect(form.reasons.length).toBeLessThanOrEqual(5);
      expect(new Set(form.reasons.map((r) => r.id)).size).toBe(form.reasons.length);
      expect(form.reasons.at(-1)).toMatchObject({ id: "other", needsNote: true });
      for (const r of form.reasons) expect(r.label.length).toBeLessThanOrEqual(60);
    }
  });
});

describe("readReport", () => {
  it("names the lesson and the exact question itself, so learners can't make them up", () => {
    const row = readReport({ kind: "question", reason: "wrong-answer", note: " Check B ", page: "/practice/session", questionId: question.id, about: "fake" }, IPHONE);
    expect(row).toMatchObject({
      p_kind: "question",
      p_reason: "The answer seems wrong",
      p_note: "Check B",
      p_question: question.prompt.slice(0, 600),
      p_question_id: question.id,
      p_page: "/practice/session",
    });
    expect(row.p_about).not.toContain("fake");
    expect(row.p_about.length).toBeGreaterThan(5);
    expect(lessonId).toBeTruthy();
  });

  it("fits every real question into the database limits", () => {
    for (const { question: q } of getQuestionPool()) {
      const row = readReport({ kind: "question", reason: "typo", note: "", page: "/practice/session", questionId: q.id }, "");
      expect(row, q.id).not.toBeNull();
      expect(row.p_question.length).toBeLessThanOrEqual(600);
      expect(row.p_question_id.length).toBeLessThanOrEqual(120);
      expect(row.p_about.length).toBeLessThanOrEqual(160);
    }
  });

  it("adds the code from the error page, and ignores anything that isn't one", () => {
    expect(readReport({ ...bug, code: "4F2A91" }, IPHONE).p_device).toBe("Safari on iPhone, 390 x 844, error 4F2A91");
    for (const code of ["<script>", "a b", "x".repeat(200), 7, null]) expect(readReport({ ...bug, code }, IPHONE).p_device).toBe("Safari on iPhone, 390 x 844");
  });

  it("describes a bug on a lesson and the device it happened on", () => {
    const row = readReport(bug, IPHONE);
    expect(row).toMatchObject({ p_kind: "bug", p_question: null, p_question_id: null, p_device: "Safari on iPhone, 390 x 844" });
    expect(row.p_about).toContain("Four Forces");
  });

  it.each([
    ["nothing", null],
    ["text", "hello"],
    ["an unknown kind", { ...bug, kind: "hack" }],
    ["an unknown reason", { ...bug, reason: "nope" }],
    ["a reason from another form", { ...bug, reason: "wrong-answer" }],
    ["something else without a note", { ...bug, reason: "other", note: "   " }],
    ["a note that is too long", { ...bug, note: "a".repeat(NOTE_LIMIT + 1) }],
    ["a note that is not text", { ...bug, note: { a: 1 } }],
    ["a page on another site", { ...bug, page: "https://example.com/" }],
    ["a page with a query", { ...bug, page: "/learn?code=secret" }],
    ["a question report without a question", { ...bug, kind: "question", reason: "typo" }],
    ["a question that doesn't exist", { ...bug, kind: "question", reason: "typo", questionId: "made-up" }],
  ])("refuses %s", (_, body) => {
    expect(readReport(body, IPHONE)).toBeNull();
  });

  it("drops invisible control characters but keeps line breaks", () => {
    expect(readReport({ ...bug, note: "one\u0000\u0007\ntwo\u202e" }, "").p_note).toBe("one\ntwo");
  });

  it("ignores a screen size that makes no sense", () => {
    expect(readReport({ ...bug, screen: { width: -5, height: "x" } }, IPHONE).p_device).toBe("Safari on iPhone");
    expect(readReport({ ...bug, screen: undefined }, IPHONE).p_device).toBe("Safari on iPhone");
  });
});

describe("describePage", () => {
  it("uses names people recognise", () => {
    for (const lab of LABS) {
      expect(describePage(`/lab/${lab.slug}`)).toBe(lab.title);
      expect(describePage(`/tools/${lab.slug}`)).toBe(lab.title);
    }
    expect(describePage("/")).toBe("Home page");
    expect(describePage("/settings")).toBe("Settings");
    expect(describePage("/practice/session")).toBe("Practice");
    expect(describePage("/curriculum/navigation")).toMatch(/Navigation/);
    expect(describePage("/something/else")).toBe("/something/else");
  });
});

describe("describeDevice", () => {
  it.each([
    ["Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36 Edg/149.0", "Edge on Windows"],
    ["Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0 Mobile Safari/537.36", "Chrome on Android"],
    ["Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0 Safari/537.36", "Chrome on Chromebook"],
    ["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Safari/605.1.15", "Safari on Mac"],
    ["Mozilla/5.0 (Windows NT 10.0; rv:140.0) Gecko/20100101 Firefox/140.0", "Firefox on Windows"],
    ["Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 400.0", "Instagram app on iPhone"],
    ["", ""],
    ["<script>alert(1)</script>", ""],
  ])("%s", (ua, expected) => {
    expect(describeDevice(ua)).toBe(expected);
  });
});
