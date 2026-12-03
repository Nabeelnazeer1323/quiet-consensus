import { isSliceVisible, votesNeeded } from "@/domain/privacy";
import { DEMOGRAPHICS, XRAY_KEYS } from "@/domain/demographics";
import type { DemographicKey, DemographicProfile, DemographicSlice, Question } from "@/types/domain";

export const XRAY_DIMENSIONS: { id: DemographicKey; label: string }[] = XRAY_KEYS.map((id) => ({ id, label: DEMOGRAPHICS[id].label }));

export type XRayRow =
  | { kind: "locked"; label: string; needed: number; isYou: boolean }
  | { kind: "visible"; slice: DemographicSlice; isYou: boolean; isMaxDivergence: boolean; delta: number };

function isYourSlice(dim: DemographicKey, slice: DemographicSlice, d: DemographicProfile | undefined): boolean {
  const mine = d?.[dim];
  return mine !== undefined && slice.value === mine;
}

/**
 * Rendering-layer Rule of 10: under-threshold slices become "locked" rows that carry
 * NO distribution data at all, so a component cannot accidentally render a percentage.
 */
export function buildXRayRows(
  q: Question,
  dim: DemographicKey,
  focusOptionId: string,
  demographics: DemographicProfile | undefined,
): XRayRow[] {
  const slices = q.breakdowns[dim] ?? [];
  const global = q.distribution[focusOptionId] ?? 0;
  const deltas = slices.map((s) => (isSliceVisible(s) ? Math.abs((s.distribution[focusOptionId] ?? 0) - global) : -1));
  const maxDelta = Math.max(-1, ...deltas);
  const maxIndex = maxDelta > 0 ? deltas.indexOf(maxDelta) : -1; // ties: flag only the first
  return slices.map((s, i) => {
    const isYou = isYourSlice(dim, s, demographics);
    if (!isSliceVisible(s)) return { kind: "locked", label: s.label, needed: votesNeeded(s), isYou };
    return { kind: "visible", slice: s, isYou, isMaxDivergence: i === maxIndex, delta: deltas[i]! };
  });
}

export function lockedCopy(needed: number): string {
  return `Gathering ${needed} more vote${needed === 1 ? "" : "s"} in this group to protect anonymity`;
}
