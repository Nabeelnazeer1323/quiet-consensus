import { isEscapeHatch } from "@/domain/stealthProfile";
import type { CalibrationGuessValue, Question } from "@/types/domain";

/** At most one calibration every N answered Focus cards; also guarantees never back-to-back. */
export const CALIBRATION_COOLDOWN = 6;
/** Starting counter for a new persona: first calibration can happen after a few instant reveals. */
export const CALIBRATION_INITIAL_COUNTER = 3;

export type CalibrationGuess = CalibrationGuessValue;

export const GUESS_PILLS: { id: CalibrationGuess; label: string }[] = [
  { id: "rare", label: "Rare (<25%)" },
  { id: "half", label: "Roughly Half (~50%)" },
  { id: "most", label: "Most (>75%)" },
];

export interface CalibrationRecord {
  guess: CalibrationGuess | null; // null = skipped
  actualPct: number;
}

export interface CalibrationState {
  cardsSinceLastCalibration: number;
  results: Record<string, CalibrationRecord>;
}

export function isCalibrationEligible(q: Question): boolean {
  return q.calibrationEligible;
}

/** Escape-hatch picks ("Not currently working") never get a calibration challenge. */
export function shouldCalibrate(q: Question, cardsSince: number, optionId?: string): boolean {
  return isCalibrationEligible(q) && !isEscapeHatch(q, optionId) && cardsSince >= CALIBRATION_COOLDOWN;
}

/** Applies one answered Focus card to the pacing state. Returns whether to calibrate it. */
export function applyAnsweredCard(state: CalibrationState, q: Question, optionId?: string): { calibrate: boolean; next: CalibrationState } {
  const calibrate = shouldCalibrate(q, state.cardsSinceLastCalibration, optionId);
  return {
    calibrate,
    next: { ...state, cardsSinceLastCalibration: calibrate ? 0 : state.cardsSinceLastCalibration + 1 },
  };
}

export function bucketOf(pct: number): CalibrationGuess {
  if (pct < 35) return "rare";
  if (pct <= 65) return "half";
  return "most";
}

export function perceptionGapCopy(guess: CalibrationGuess, actualPct: number): string {
  const label = GUESS_PILLS.find((p) => p.id === guess)!.label;
  const pct = Math.round(actualPct);
  if (bucketOf(pct) === guess) return `You guessed ${label} — spot on. ${pct}% answered the same as you.`;
  return `You guessed ${label} — actually ${pct}% feel the exact same way.`;
}

/** Social Radar summary: how many non-skipped guesses landed in the right bucket. */
export function radarAccuracy(results: Record<string, CalibrationRecord>): { checks: number; accurate: number } {
  const done = Object.values(results).filter((r) => r.guess !== null);
  return { checks: done.length, accurate: done.filter((r) => bucketOf(r.actualPct) === r.guess).length };
}
