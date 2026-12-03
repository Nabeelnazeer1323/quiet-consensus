import type { Question } from "@/types/domain";
import { buildQuestion, type QSpec } from "./seed/build";
import { CALIBRATION, MORAL, RISK, SECURITY, STEALTH, TENSION_BEHAVIORS, TENSION_IDEALS } from "./seed/questions";

function roundRobin(groups: QSpec[][]): QSpec[] {
  const out: QSpec[] = [];
  const max = Math.max(...groups.map((g) => g.length));
  for (let i = 0; i < max; i++) for (const g of groups) if (g[i]) out.push(g[i]!);
  return out;
}

/**
 * The 50 seed questions. Non-profile cards are pre-mixed (dilemma → benchmark → …) so the feed
 * sequencer only has to weave in stealth cards and keep tension pairs apart.
 */
export const MOCK_QUESTIONS: Question[] = [
  ...roundRobin([MORAL, CALIBRATION, RISK, SECURITY, [...TENSION_IDEALS, ...TENSION_BEHAVIORS]]),
  ...STEALTH,
].map(buildQuestion);
