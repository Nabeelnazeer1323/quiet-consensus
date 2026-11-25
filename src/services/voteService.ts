/** Mock vote repository, scoped per anonymous persona. Backend: replace with RPCs; keep signatures. */
import { personaKey, readJSON, writeJSON } from "@/platform/storage";
import type { VoteResult } from "@/types/domain";

export type VoteMap = Record<string, VoteResult>;

export interface VoteService {
  listVotes(profileId: string): Promise<VoteMap>;
  /** Idempotent: a second vote on the same question returns the original and changes nothing. */
  castVote(profileId: string, questionId: string, optionId: string): Promise<VoteResult>;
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
    const vote: VoteResult = { questionId, optionId, votedAt: new Date().toISOString() };
    writeJSON(key(profileId), { ...votes, [questionId]: vote });
    return vote;
  },
};
