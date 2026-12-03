/** Mock vote repository, scoped per anonymous persona. Backend: replace with RPCs; keep signatures. */
import { canChangeVote } from "@/domain/voteChange";
import { clock } from "@/platform/clock";
import { personaKey, readJSON, writeJSON } from "@/platform/storage";
import type { CalibrationGuessValue, DemographicProfile, VoteResult } from "@/types/domain";

export type VoteMap = Record<string, VoteResult>;

export interface ChangeVoteResult {
  status: "changed" | "noop" | "rejected";
  vote: VoteResult | undefined;
}

export interface CastVoteMeta {
  /** Frozen copy of the profile at tap time. */
  demographicSnapshot?: DemographicProfile;
  /** Card visible → tap. */
  dwellMs?: number;
}

export interface VoteService {
  listVotes(profileId: string): Promise<VoteMap>;
  /** Idempotent: a second vote on the same question returns the original and changes nothing. */
  castVote(profileId: string, questionId: string, optionId: string, meta?: CastVoteMeta): Promise<VoteResult>;
  /**
   * One-time accidental-tap correction. Same option = no-op (does not use up the change).
   * Rejected after one change or past CHANGE_SERVER_CEILING_MS. Replaces the vote in place,
   * so the answered count never grows. Backend: also move aggregate/slice counts -1/+1 and
   * re-pick the analysis fact for the new choice.
   */
  changeVote(profileId: string, input: { questionId: string; newOptionId: string; now?: number }): Promise<ChangeVoteResult>;
  /** Records the calibration guess made right after the vote (null = skipped). */
  setCalibrationGuess(profileId: string, questionId: string, guess: CalibrationGuessValue | null): Promise<void>;
}

const key = (pid: string) => personaKey(pid, "votes");

/** Older saved votes lack the newer fields; fill safe defaults so every record has the full shape. */
function normalize(pid: string, v: Partial<VoteResult> & { questionId: string; optionId: string }): VoteResult {
  const votedAt = v.votedAt ?? v.createdAt ?? new Date(0).toISOString();
  return {
    ...v,
    questionId: v.questionId,
    optionId: v.optionId,
    userId: v.userId ?? pid,
    votedAt,
    createdAt: v.createdAt ?? votedAt,
    demographicSnapshot: v.demographicSnapshot ?? {},
    calibrationGuess: v.calibrationGuess ?? null,
    dwellMs: v.dwellMs ?? 0,
    isShadow: v.isShadow ?? false,
  };
}

function read(pid: string): VoteMap {
  const raw = readJSON<VoteMap>(key(pid), {});
  return Object.fromEntries(Object.entries(raw).map(([id, v]) => [id, normalize(pid, v)]));
}

export const voteService: VoteService = {
  async listVotes(profileId) {
    return read(profileId);
  },
  async castVote(profileId, questionId, optionId, meta = {}) {
    const votes = read(profileId);
    const existing = votes[questionId];
    if (existing) return existing;
    const at = new Date(clock.now()).toISOString();
    const vote: VoteResult = {
      questionId,
      userId: profileId,
      optionId,
      votedAt: at,
      createdAt: at,
      demographicSnapshot: { ...(meta.demographicSnapshot ?? {}) },
      calibrationGuess: null,
      dwellMs: Math.max(0, Math.round(meta.dwellMs ?? 0)),
      isShadow: false,
    };
    writeJSON(key(profileId), { ...votes, [questionId]: vote });
    return vote;
  },
  async changeVote(profileId, { questionId, newOptionId, now = clock.now() }) {
    const votes = read(profileId);
    const current = votes[questionId];
    if (current && !current.hasChangedVote && current.optionId === newOptionId) return { status: "noop", vote: current };
    if (!canChangeVote(current, now) || !current) return { status: "rejected", vote: current };
    const vote: VoteResult = { ...current, optionId: newOptionId, hasChangedVote: true };
    writeJSON(key(profileId), { ...votes, [questionId]: vote });
    return { status: "changed", vote };
  },
  async setCalibrationGuess(profileId, questionId, guess) {
    const votes = read(profileId);
    const current = votes[questionId];
    if (!current) return;
    writeJSON(key(profileId), { ...votes, [questionId]: { ...current, calibrationGuess: guess } });
  },
};
