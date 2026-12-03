import { describe, expect, it } from "vitest";
import { MOCK_COMMENTS } from "@/data/mockComments";
import { MOCK_QUESTIONS } from "@/data/mockQuestions";
import { isSliceVisible, votesNeeded } from "@/domain/privacy";

const sum = (d: Record<string, number>) => Object.values(d).reduce((a, b) => a + b, 0);

describe("seed data", () => {
  it("has the 50 seed questions with unique ids", () => {
    expect(MOCK_QUESTIONS).toHaveLength(50);
    expect(new Set(MOCK_QUESTIONS.map((q) => q.id)).size).toBe(50);
  });

  it("has 10 stealth cards, 6 tension pairs, 10 calibration cards and 2 spectrum cards", () => {
    const stealth = MOCK_QUESTIONS.filter((q) => q.isStealthProfile);
    expect(stealth).toHaveLength(10);
    for (const q of stealth) {
      expect(q.demographicKey, q.id).toBeTruthy();
      for (const o of q.options) if (!o.isEscapeHatch) expect(o.demographicValue, `${q.id}/${o.id}`).not.toBeUndefined();
    }
    const pairs = new Map<string, string[]>();
    for (const q of MOCK_QUESTIONS) if (q.tensionId) pairs.set(q.tensionId, [...(pairs.get(q.tensionId) ?? []), q.layer ?? ""]);
    expect(pairs.size).toBe(6);
    for (const layers of pairs.values()) expect(layers.sort()).toEqual(["behavior", "ideal"]);
    for (const q of MOCK_QUESTIONS.filter((x) => x.tensionId)) expect(q.options.some((o) => o.id === q.tensionTriggerOptionId)).toBe(true);
    expect(MOCK_QUESTIONS.filter((q) => q.calibrationEligible)).toHaveLength(10);
    const spectrum = MOCK_QUESTIONS.filter((q) => q.type === "spectrum_5");
    expect(spectrum.map((q) => q.id).sort()).toEqual(["q-family-approval", "q-trust-earned-back"]);
    for (const q of spectrum) {
      expect(q.options).toHaveLength(5);
      expect(q.spectrumLabels?.left && q.spectrumLabels.right).toBeTruthy();
    }
  });

  it.each(MOCK_QUESTIONS.map((q) => [q.id, q] as const))("%s has complete metadata and valid splits", (_id, q) => {
    expect(q.options.length).toBeGreaterThanOrEqual(2);
    expect(q.options.length).toBeLessThanOrEqual(5);
    const ids = q.options.map((o) => o.id).sort();
    expect(new Set(ids).size).toBe(ids.length);
    expect(Object.keys(q.distribution).sort()).toEqual(ids);
    expect(Math.abs(sum(q.distribution) - 100)).toBeLessThanOrEqual(1);
    expect(q.plotTwist.length).toBeGreaterThan(10);
    expect(q.plotTwist, q.id).not.toMatch(/^\s*plot[\s-]*twist\s*[:\-–—]/i);
    for (const o of q.options) {
      expect(o.storyPhrase.length, `${q.id}/${o.id}`).toBeGreaterThan(2);
      if (!q.isStealthProfile && !o.isEscapeHatch) expect(Object.keys(o.traitWeights ?? {}).length, `${q.id}/${o.id}`).toBeGreaterThan(0);
      if (o.isEscapeHatch) expect(o.traitWeights).toBeUndefined();
      for (const w of Object.values(o.traitWeights ?? {})) expect(Math.abs(w)).toBeLessThanOrEqual(2);
    }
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

  it("every non-profile question has perspectives from at least two camps with valid votes", () => {
    for (const q of MOCK_QUESTIONS.filter((x) => !x.isStealthProfile)) {
      const cs = MOCK_COMMENTS.filter((c) => c.questionId === q.id);
      expect(cs.length, q.id).toBeGreaterThanOrEqual(2);
      expect(new Set(cs.map((c) => c.optionId)).size, q.id).toBeGreaterThanOrEqual(2);
      for (const c of cs) expect(q.options.some((o) => o.id === c.optionId), `${q.id}/${c.optionId}`).toBe(true);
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
