import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { getQuestionPool } from "@/content";
import * as LabPages from "@/components/lab/LabPages";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { FeedbackPanel } from "@/components/questions/FeedbackPanel";
import { REPORT_FORMS } from "@/lib/reports/forms";
import { FeedbackCard, QuestionReportButton } from "../ReportButtons";
import { ReportForm } from "../ReportForm";

const { question } = getQuestionPool()[0];
const panel = (result) => renderToStaticMarkup(<FeedbackPanel question={question} result={result} canCheck onCheck={() => {}} onContinue={() => {}} />);
const form = (draft, props) => renderToStaticMarkup(<ReportForm draft={{ kind: "bug", reason: null, note: "", ...draft }} onChange={() => {}} onSent={() => {}} {...props} />);

describe("the report button on questions", () => {
  it("is there before and after answering", () => {
    for (const html of [panel(null), panel({ correct: true }), panel({ correct: false })]) {
      expect(html).toContain('aria-label="Report a problem with this question"');
    }
  });

  it("is on timed practice too, which has its own bar", () => {
    expect(readFileSync("src/components/practice/PracticeSession.js", "utf8")).toMatch(/<QuestionReportButton key=\{item\.question\.id\}/);
  });

  it("is a full-size tap target", () => {
    expect(renderToStaticMarkup(<QuestionReportButton questionId={question.id} />)).toMatch(/h-14 w-14/);
  });
});

describe("the feedback card", () => {
  it("offers a bug report and an idea", () => {
    const html = renderToStaticMarkup(<FeedbackCard title="Spot a problem, or have an idea?" />);
    expect(html).toContain("Report a bug");
    expect(html).toContain("Share an idea");
  });

  it("is at the end of every lab", () => {
    const labs = Object.entries(LabPages).filter(([name]) => name.endsWith("LabContent"));
    expect(labs).toHaveLength(6);
    for (const [name, Lab] of labs) expect(renderToStaticMarkup(<Lab />), name).toContain("Report a bug");
  });

  it("is at the end of lessons and practice, in settings and in the side menu", () => {
    for (const file of ["lesson/LessonComplete", "practice/PracticeResults", "settings/SettingsPanel"]) {
      expect(readFileSync(`src/components/${file}.js`, "utf8"), file).toContain("<FeedbackCard");
    }
    expect(readFileSync("src/components/layout/AppShell.js", "utf8")).toContain("<FeedbackTrigger");
  });

  it("is in the site footer", () => {
    expect(renderToStaticMarkup(<SiteFooter />)).toContain("Send feedback");
  });
});

describe("the form", () => {
  it("lists every reason as a labelled choice", () => {
    for (const [kind, { title, reasons }] of Object.entries(REPORT_FORMS)) {
      const html = form({ kind }, { questionId: kind === "question" ? question.id : undefined });
      expect(html).toContain(title.replace("'", "&#x27;"));
      expect(html.match(/name="report-reason"/g)).toHaveLength(reasons.length);
    }
  });

  it("lets people switch between a bug and an idea, but not away from a question", () => {
    expect(form({})).toContain('name="report-kind"');
    expect(form({ kind: "question" }, { questionId: question.id })).not.toContain('name="report-kind"');
  });

  it("asks people to leave personal details out, and says what else is sent", () => {
    const html = form({});
    expect(html).toMatch(/leave out your name and contact details/i);
    expect(html).toMatch(/browser/);
    expect(html).toContain('href="/privacy"');
    expect(html).not.toMatch(/type="email"|\u2014/);
  });

  it("only calls the note optional when it is", () => {
    expect(form({ reason: "typo" })).toContain("(optional)");
    expect(form({ reason: "other" })).not.toContain("(optional)");
  });
});
