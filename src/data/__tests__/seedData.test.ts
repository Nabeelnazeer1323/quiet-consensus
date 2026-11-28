import { describe, expect, it } from "vitest";
import { MOCK_COMMENTS } from "@/data/mockComments";
import { MOCK_QUESTIONS } from "@/data/mockQuestions";
import { isSliceVisible, votesNeeded } from "@/domain/privacy";

const sum = (d: Record<string, number>) => Object.values(d).reduce((a, b) => a + b, 0);

describe("seed data", () => {
  it("has 12–15 questions with unique ids and exactly one builder card", () => {
    expect(MOCK_QUESTIONS.length).toBeGreaterThanOrEqual(12);
    expect(MOCK_QUESTIONS.length).toBeLessThanOrEqual(15);
    expect(new Set(MOCK_QUESTIONS.map((q) => q.id)).size).toBe(MOCK_QUESTIONS.length);
    const builders = MOCK_QUESTIONS.filter((q) => q.mood === "builder");
    expect(builders).toHaveLength(1);
    expect(builders[0]?.builderNote).toBeTruthy();
  });

  it.each(MOCK_QUESTIONS.map((q) => [q.id, q] as const))("%s has valid options and splits", (_id, q) => {
    expect(q.options.length).toBeGreaterThanOrEqual(2);
    expect(q.options.length).toBeLessThanOrEqual(4);
    const ids = q.options.map((o) => o.id).sort();
    expect(Object.keys(q.distribution).sort()).toEqual(ids);
    expect(Math.abs(sum(q.distribution) - 100)).toBeLessThanOrEqual(1);
    expect(q.plotTwist.length).toBeGreaterThan(10);
    expect(q.plotTwist, q.id).not.toMatch(/^\s*plot[\s-]*twist\s*[:\-–—]/i);
    if (q.calibrationEligible) expect(q.options).toHaveLength(2);
    for (const slices of Object.values(q.breakdowns)) {
      for (const sl of slices ?? []) {
        expect(Object.keys(sl.distribution).sort()).toEqual(ids);
        expect(Math.abs(sum(sl.distribution) - 100)).toBeLessThanOrEqual(1);
      }
    }
  });

  it("has at least two questions with a slice under the Rule of 10", () => {
    const withSmall = MOCK_QUESTIONS.filter((q) =>
      Object.values(q.breakdowns).some((sl) => sl?.some((s) => !isSliceVisible(s))),
    );
    expect(withSmall.length).toBeGreaterThanOrEqual(2);
  });

  it("every question has 4–6 comments across at least two camps with valid votes", () => {
    for (const q of MOCK_QUESTIONS) {
      const cs = MOCK_COMMENTS.filter((c) => c.questionId === q.id);
      expect(cs.length, q.id).toBeGreaterThanOrEqual(4);
      expect(cs.length, q.id).toBeLessThanOrEqual(6);
      expect(new Set(cs.map((c) => c.optionId)).size, q.id).toBeGreaterThanOrEqual(2);
      for (const c of cs) expect(q.options.some((o) => o.id === c.optionId)).toBe(true);
    }
  });
});

describe("Rule of 10", () => {
  it("hides slices with 9 or fewer votes and shows slices with 10+", () => {
    expect(isSliceVisible({ label: "x", sampleSize: 9, distribution: {} })).toBe(false);
    expect(isSliceVisible({ label: "x", sampleSize: 10, distribution: {} })).toBe(true);
    expect(votesNeeded({ label: "x", sampleSize: 6, distribution: {} })).toBe(4);
  });
});
