import type { DemographicSlice } from "@/types/domain";

/** Rule of 10: never render a percentage for a cohort smaller than this. */
export const MIN_SLICE_SAMPLE = 10;

export function isSliceVisible(slice: DemographicSlice): boolean {
  return slice.sampleSize >= MIN_SLICE_SAMPLE;
}

export function votesNeeded(slice: DemographicSlice): number {
  return Math.max(0, MIN_SLICE_SAMPLE - slice.sampleSize);
}
