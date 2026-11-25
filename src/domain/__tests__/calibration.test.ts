import { describe, expect, it } from "vitest";
import { MOCK_QUESTIONS } from "@/data/mockQuestions";
import {
  CALIBRATION_COOLDOWN,
  applyAnsweredCard,
  isCalibrationEligible,
  perceptionGapCopy,
  radarAccuracy,
  shouldCalibrate,
  type CalibrationState,
} from "@/domain/calibration";
import { cohortFeedback } from "@/domain/baseline";

const q = (id: string) => MOCK_QUESTIONS.find((x) => x.id === id)!;

describe("calibration eligibility", () => {
  it("only binary questions tagged eligible qualify", () => {
    expect(isCalibrationEligible(q("q-imposter"))).toBe(true);
    expect(isCalibrationEligible(q("q-rehearse-calls"))).toBe(false); // 3 options
    expect(isCalibrationEligible(q("q-builder-next"))).toBe(false); // binary, not tagged
    expect(isCalibrationEligible({ ...q("q-rehearse-calls"), calibrationEligible: true })).toBe(false);
  });
  it("cooldown is 6 cards: 5 since last → no, 6 → yes", () => {
    expect(CALIBRATION_COOLDOWN).toBe(6);
    expect(shouldCalibrate(q("q-imposter"), 5)).toBe(false);
    expect(shouldCalibrate(q("q-imposter"), 6)).toBe(true);
  });
  it("never fires back-to-back or more than once per 6 cards, even with only eligible cards", () => {
    let s: CalibrationState = { cardsSinceLastCalibration: 6, results: {} };
    const fired: number[] = [];
    for (let i = 0; i < 40; i++) {
      const r = applyAnsweredCard(s, q("q-imposter"));
      if (r.calibrate) fired.push(i);
      s = r.next;
    }
    for (let i = 1; i < fired.length; i++) expect(fired[i]! - fired[i - 1]!).toBeGreaterThanOrEqual(CALIBRATION_COOLDOWN);
  });
  it("ineligible cards still advance the counter", () => {
    const r = applyAnsweredCard({ cardsSinceLastCalibration: 2, results: {} }, q("q-rehearse-calls"));
    expect(r).toEqual({ calibrate: false, next: { cardsSinceLastCalibration: 3, results: {} } });
  });
});

describe("copy", () => {
  it("perception gap wording", () => {
    expect(perceptionGapCopy("rare", 74)).toBe("You guessed Rare (<25%) — actually 74% feel the exact same way.");
    expect(perceptionGapCopy("most", 71)).toBe("You guessed Most (>75%) — spot on. 71% answered the same as you.");
  });
  it("radar ignores skips", () => {
    expect(radarAccuracy({ a: { guess: "most", actualPct: 71 }, b: { guess: "rare", actualPct: 62 }, c: { guess: null, actualPct: 10 } })).toEqual({ checks: 2, accurate: 1 });
  });
  it("cohort feedback", () => {
    expect(cohortFeedback("25–31")).toBe("You're joining 42% of early members in the 25–31 cohort.");
  });
});
