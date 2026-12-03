import { describe, expect, it } from "vitest";
import { sortMyQuestions } from "@/domain/myQuestions";
import type { SubmittedQuestion } from "@/types/submission";

const q = (id: string, submittedAt: string, createdAt?: string): SubmittedQuestion => ({
  id, template: "Have you ever...", prompt: id, options: ["A", "B"], submittedAt, ...(createdAt ? { createdAt } : {}), status: "submitted-for-batch-2",
});

describe("sortMyQuestions", () => {
  it("puts the newest question first, using submittedAt for older records", () => {
    const out = sortMyQuestions([q("old", "2026-01-01T00:00:00Z"), q("new", "2026-03-01T00:00:00Z", "2026-03-01T00:00:00Z"), q("mid", "2026-02-01T00:00:00Z")]);
    expect(out.map((x) => x.id)).toEqual(["new", "mid", "old"]);
  });
});
