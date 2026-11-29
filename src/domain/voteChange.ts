import type { VoteResult } from "@/types/domain";

/** How long the "Wrong tap? Change" link is shown after a vote. */
export const CHANGE_UI_WINDOW_MS = 7000;
/** Hard limit enforced by the vote store (UI window + 3s latency buffer). */
export const CHANGE_SERVER_CEILING_MS = 10000;

/** A vote may be corrected once, within the server ceiling since the original vote. */
export function canChangeVote(vote: VoteResult | undefined, now: number): boolean {
  if (!vote || vote.hasChangedVote) return false;
  const at = Date.parse(vote.votedAt);
  if (Number.isNaN(at)) return false;
  const elapsed = now - at;
  return elapsed >= 0 && elapsed <= CHANGE_SERVER_CEILING_MS;
}
