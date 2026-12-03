import type { Question } from "@/types/domain";

/** Unanswered questions, keeping the sequenced feed order (see feedSequencer). */
export function buildFocusDeck(questions: Question[], answered: Set<string>): Question[] {
  return questions.filter((q) => !answered.has(q.id));
}
