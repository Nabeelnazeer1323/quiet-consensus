import type { Question } from "@/types/domain";

/** 0-based slots: profile cards live between card #3 and card #28. */
export const STEALTH_FIRST_INDEX = 2;
export const STEALTH_LAST_INDEX = 27;
/** Two cards sharing a tensionId sit at least this many positions apart. */
export const TENSION_GAP = 10;

function stealthSlots(n: number): number[] {
  if (n <= 0) return [];
  if (n === 1) return [STEALTH_FIRST_INDEX];
  const span = STEALTH_LAST_INDEX - STEALTH_FIRST_INDEX;
  return Array.from({ length: n }, (_, i) => STEALTH_FIRST_INDEX + Math.round((i * span) / (n - 1)));
}

/**
 * Deterministic feed order: two hook cards first, profile cards spread evenly across
 * positions 3–28 (never adjacent), and tension pairs kept ≥ TENSION_GAP apart.
 */
export function sequenceFeed(questions: Question[]): Question[] {
  const stealth = questions.filter((q) => q.isStealthProfile);
  const rest = questions.filter((q) => !q.isStealthProfile);
  const slots = new Set(stealthSlots(stealth.length));
  const placedTension = new Map<string, number>();
  const out: Question[] = [];
  while (rest.length || stealth.length) {
    const idx = out.length;
    let next: Question | undefined;
    if ((slots.has(idx) && stealth.length) || !rest.length) next = stealth.shift();
    else {
      const ok = rest.findIndex((q) => !q.tensionId || idx - (placedTension.get(q.tensionId) ?? -Infinity) >= TENSION_GAP);
      next = rest.splice(ok === -1 ? 0 : ok, 1)[0];
    }
    if (!next) break;
    if (next.tensionId) placedTension.set(next.tensionId, idx);
    out.push(next);
  }
  return out;
}
