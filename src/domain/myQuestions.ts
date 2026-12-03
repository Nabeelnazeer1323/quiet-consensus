import type { SubmittedQuestion } from "@/types/submission";

/** Newest first (same-time ties: later saved first); older records without createdAt fall back to submittedAt. */
export function sortMyQuestions(items: SubmittedQuestion[]): SubmittedQuestion[] {
  const t = (q: SubmittedQuestion) => Date.parse(q.createdAt ?? q.submittedAt) || 0;
  return [...items].reverse().sort((a, b) => t(b) - t(a));
}
