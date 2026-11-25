import type { Question, VoteResult } from "@/types/domain";

export interface Outlier {
  question: Question;
  myPct: number;
  disagreePct: number;
}

/** Up to 3 minority votes, strongest disagreement first. */
export function findOutliers(questions: Question[], votes: Record<string, VoteResult>, limit = 3): Outlier[] {
  return questions
    .flatMap((q) => {
      const v = votes[q.id];
      if (!v) return [];
      const myPct = Math.round(q.distribution[v.optionId] ?? 0);
      const max = Math.max(...Object.values(q.distribution));
      return myPct < max ? [{ question: q, myPct, disagreePct: 100 - myPct }] : [];
    })
    .sort((a, b) => b.disagreePct - a.disagreePct)
    .slice(0, limit);
}

export function outlierCopy(o: Outlier): string {
  return `You disagreed with ${o.disagreePct}% of your peers on`;
}
