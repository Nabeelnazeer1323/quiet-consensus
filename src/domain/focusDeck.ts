import type { Question } from "@/types/domain";

/** Unanswered questions, keeping the sequenced feed order (see feedSequencer). */
export function buildFocusDeck(questions: Question[], answered: Set<string>): Question[] {
  return questions.filter((q) => !answered.has(q.id));
}

export type FocusDeckMode = "active" | "review";

export interface FocusDeckState {
  mode: FocusDeckMode;
  /** Active: unanswered questions only. Review: the whole pool, in feed order. */
  deck: Question[];
  unansweredCount: number;
}

/**
 * Single source for Focus mode + cards. Completion is decided by ID membership
 * against the current pool, never by vote counts (votes on other questions don't count).
 */
export function getFocusDeckState(questions: Question[], answered: Set<string>): FocusDeckState {
  const unanswered = buildFocusDeck(questions, answered);
  const review = questions.length > 0 && unanswered.length === 0;
  return { mode: review ? "review" : "active", deck: review ? questions : unanswered, unansweredCount: unanswered.length };
}

/** Card #0 (intro) shows only to someone with no answers yet; decide once per Focus mount. */
export function shouldShowIntro(answeredCount: number): boolean {
  return answeredCount === 0;
}
