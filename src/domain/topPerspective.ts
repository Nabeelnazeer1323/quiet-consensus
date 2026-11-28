import type { PerspectiveComment } from "@/types/domain";

/** Never substitute a different voting camp when this camp has no perspectives. */
export function topPerspective(comments: readonly PerspectiveComment[], optionId: string): PerspectiveComment | undefined {
  return comments.reduce<PerspectiveComment | undefined>((top, comment) => {
    if (comment.optionId !== optionId) return top;
    return !top || comment.resonance > top.resonance ? comment : top;
  }, undefined);
}