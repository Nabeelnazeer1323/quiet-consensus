import { DEMOGRAPHICS } from "@/domain/demographics";
import type { DemographicKey, DemographicProfile, Question } from "@/types/domain";

export function isEscapeHatch(q: Question, optionId: string | undefined): boolean {
  return !!q.options.find((o) => o.id === optionId)?.isEscapeHatch;
}

/** Profile patch written when a stealth profile card is answered; null for any other card or an escape hatch. */
export function stealthUpdate(q: Question, optionId: string): DemographicProfile | null {
  if (!q.isStealthProfile || !q.demographicKey) return null;
  const opt = q.options.find((o) => o.id === optionId);
  if (!opt || opt.isEscapeHatch || opt.demographicValue === undefined) return null;
  return { [q.demographicKey]: opt.demographicValue };
}

/** Share of non-escape answers that picked this option (escape hatches leave the denominator). */
export function pctExcludingEscape(q: Question, optionId: string): number {
  const escape = q.options.filter((o) => o.isEscapeHatch).reduce((s, o) => s + (q.distribution[o.id] ?? 0), 0);
  const denom = 100 - escape;
  return denom > 0 ? ((q.distribution[optionId] ?? 0) / denom) * 100 : 0;
}

/** "Your Context" rows: profile keys the user has already given, in a stable order. */
export function contextKeys(profile: DemographicProfile | undefined): DemographicKey[] {
  return (Object.keys(DEMOGRAPHICS) as DemographicKey[]).filter((k) => profile?.[k] !== undefined);
}
