import { isSliceVisible, votesNeeded } from "@/domain/privacy";
import type { DemographicDimension, DemographicSlice, Question } from "@/types/domain";
import type { AnonymousProfile } from "@/types/identity";

export const XRAY_DIMENSIONS: { id: DemographicDimension; label: string }[] = [
  { id: "age", label: "Age" },
  { id: "industry", label: "Industry" },
  { id: "city", label: "City / Area" },
  { id: "living", label: "Living Situation" },
];

export type XRayRow =
  | { kind: "locked"; label: string; needed: number; isYou: boolean }
  | { kind: "visible"; slice: DemographicSlice; isYou: boolean; isMaxDivergence: boolean; delta: number };

function isYourSlice(dim: DemographicDimension, label: string, d: AnonymousProfile["demographics"]): boolean {
  if (dim === "age") return d?.ageBracket === label;
  if (dim === "industry") return d?.field === label;
  return false;
}

/**
 * Rendering-layer Rule of 10: under-threshold slices become "locked" rows that carry
 * NO distribution data at all, so a component cannot accidentally render a percentage.
 */
export function buildXRayRows(
  q: Question,
  dim: DemographicDimension,
  focusOptionId: string,
  demographics: AnonymousProfile["demographics"],
): XRayRow[] {
  const slices = q.breakdowns[dim] ?? [];
  const global = q.distribution[focusOptionId] ?? 0;
  const deltas = slices.map((s) => (isSliceVisible(s) ? Math.abs((s.distribution[focusOptionId] ?? 0) - global) : -1));
  const maxDelta = Math.max(-1, ...deltas);
  const maxIndex = maxDelta > 0 ? deltas.indexOf(maxDelta) : -1; // ties: flag only the first
  return slices.map((s, i) => {
    const isYou = isYourSlice(dim, s.label, demographics);
    if (!isSliceVisible(s)) return { kind: "locked", label: s.label, needed: votesNeeded(s), isYou };
    return { kind: "visible", slice: s, isYou, isMaxDivergence: i === maxIndex, delta: deltas[i]! };
  });
}

export function lockedCopy(needed: number): string {
  return `Gathering ${needed} more vote${needed === 1 ? "" : "s"} in this group to protect anonymity`;
}
