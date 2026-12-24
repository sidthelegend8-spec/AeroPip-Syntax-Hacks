import { describe, expect, it } from "vitest";
import { Plane } from "@/components/icons";
import { SUBJECT_DEFINITIONS as SUBJECTS } from "@/content/subjects";
import { SUBJECT_ICONS, subjectIconFor } from "../SubjectIcon";

describe("subject icons", () => {
  it("gives every course its own icon, not the plane fallback", () => {
    for (const s of SUBJECTS) {
      expect(SUBJECT_ICONS[s.icon], `${s.id} uses "${s.icon}"`).toBeDefined();
    }
  });

  it("falls back to the plane for an unknown icon", () => {
    expect(subjectIconFor("nope")).toBe(Plane);
  });
});
