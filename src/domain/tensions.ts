import type { Question, VoteResult } from "@/types/domain";

export interface QuietContradiction {
  tensionId: string;
  ideal: { question: Question; answer: string };
  behavior: { question: Question; answer: string };
}

/** Pairs where the user picked the trigger option on both the ideal and the behavior card. */
export function findContradictions(questions: Question[], votes: Record<string, VoteResult>): QuietContradiction[] {
  const byId = new Map<string, { ideal?: Question; behavior?: Question }>();
  for (const q of questions) {
    if (!q.tensionId || (q.layer !== "ideal" && q.layer !== "behavior")) continue;
    const entry = byId.get(q.tensionId) ?? {};
    entry[q.layer] = q;
    byId.set(q.tensionId, entry);
  }
  const out: QuietContradiction[] = [];
  for (const [tensionId, { ideal, behavior }] of byId) {
    if (!ideal || !behavior) continue;
    const vi = votes[ideal.id];
    const vb = votes[behavior.id];
    if (!vi || !vb || vi.optionId !== ideal.tensionTriggerOptionId || vb.optionId !== behavior.tensionTriggerOptionId) continue;
    const label = (q: Question, id: string) => q.options.find((o) => o.id === id)?.label ?? id;
    out.push({ tensionId, ideal: { question: ideal, answer: label(ideal, vi.optionId) }, behavior: { question: behavior, answer: label(behavior, vb.optionId) } });
  }
  return out;
}
