import type { Question } from "@/types/domain";

/** Unanswered questions, keeping the sequenced feed order (see feedSequencer). */
export function buildFocusDeck(questions: Question[], answered: Set<string>): Question[] {
  return questions.filter((q) => !answered.has(q.id));
}

/** Card #0 (intro) shows only to someone with no answers yet; decide once per Focus mount. */
export function shouldShowIntro(answeredCount: number): boolean {
  return answeredCount === 0;
}
