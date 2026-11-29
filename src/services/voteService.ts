/** Mock vote repository, scoped per anonymous persona. Backend: replace with RPCs; keep signatures. */
import { canChangeVote } from "@/domain/voteChange";
import { clock } from "@/platform/clock";
import { personaKey, readJSON, writeJSON } from "@/platform/storage";
import type { VoteResult } from "@/types/domain";

export type VoteMap = Record<string, VoteResult>;

export interface ChangeVoteResult {
  status: "changed" | "noop" | "rejected";
  vote: VoteResult | undefined;
}

export interface VoteService {
  listVotes(profileId: string): Promise<VoteMap>;
  /** Idempotent: a second vote on the same question returns the original and changes nothing. */
  castVote(profileId: string, questionId: string, optionId: string): Promise<VoteResult>;
  /**
   * One-time accidental-tap correction. Same option = no-op (does not use up the change).
   * Rejected after one change or past CHANGE_SERVER_CEILING_MS. Replaces the vote in place,
   * so the answered count never grows. Backend: also move aggregate/slice counts -1/+1 and
   * re-pick the analysis fact for the new choice.
   */
  changeVote(profileId: string, input: { questionId: string; newOptionId: string; now?: number }): Promise<ChangeVoteResult>;
}

const key = (pid: string) => personaKey(pid, "votes");

export const voteService: VoteService = {
  async listVotes(profileId) {
    return readJSON<VoteMap>(key(profileId), {});
  },
  async castVote(profileId, questionId, optionId) {
    const votes = readJSON<VoteMap>(key(profileId), {});
    const existing = votes[questionId];
    if (existing) return existing;
    const vote: VoteResult = { questionId, optionId, votedAt: new Date(clock.now()).toISOString() };
    writeJSON(key(profileId), { ...votes, [questionId]: vote });
    return vote;
  },
  async changeVote(profileId, { questionId, newOptionId, now = clock.now() }) {
    const votes = readJSON<VoteMap>(key(profileId), {});
    const current = votes[questionId];
    if (current && !current.hasChangedVote && current.optionId === newOptionId) return { status: "noop", vote: current };
    if (!canChangeVote(current, now) || !current) return { status: "rejected", vote: current };
    const vote: VoteResult = { ...current, optionId: newOptionId, hasChangedVote: true };
    writeJSON(key(profileId), { ...votes, [questionId]: vote });
    return { status: "changed", vote };
  },
};
