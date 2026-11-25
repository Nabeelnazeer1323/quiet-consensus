import type { Question } from "@/types/domain";

/** Builder card sits at this 0-based slot (position #5) in the Focus deck. */
export const BUILDER_POSITION = 4;

/** Unanswered questions, with an unanswered Builder card moved to position #5 (or last if the deck is shorter). */
export function buildFocusDeck(questions: Question[], answered: Set<string>): Question[] {
  const open = questions.filter((q) => !answered.has(q.id));
  const builderIdx = open.findIndex((q) => q.mood === "builder");
  if (builderIdx === -1) return open;
  const [builder] = open.splice(builderIdx, 1);
  open.splice(Math.min(BUILDER_POSITION, open.length), 0, builder!);
  return open;
}
