import type { Question } from "@/types/domain";

export function revealHeadline(q: Question, optionId: string): string {
  const pct = Math.round(q.distribution[optionId] ?? 0);
  const max = Math.max(...Object.values(q.distribution));
  if (pct >= max) return pct >= 50 ? `You're with the ${pct}% majority.` : `You're with the biggest group — ${pct}%.`;
  if (pct < 25) return `You're in the ${pct}% secret minority.`;
  return `You're with ${pct}% of people.`;
}

/**
 * The reveal shows the analysis fact on its own — no "Plot Twist" label.
 * Seed/backend copy that still carries the label is stripped here so screens
 * never render it.
 */
export function analysisFact(text: string): string {
  return text.replace(/^\s*plot[\s-]*twist\s*[:\-–—]\s*/i, "").trim();
}

export function isMinorityVote(q: Question, optionId: string): boolean {
  return (q.distribution[optionId] ?? 0) < Math.max(...Object.values(q.distribution));
}
