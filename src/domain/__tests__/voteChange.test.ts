import type { VoteResult } from "@/types/domain";
import { describe, expect, it } from "vitest";
import { canChangeVote, CHANGE_SERVER_CEILING_MS } from "@/domain/voteChange";

const t0 = Date.parse("2026-01-01T00:00:00.000Z");
const at = new Date(t0).toISOString();
const vote: VoteResult = { questionId: "q", userId: "p", optionId: "a", votedAt: at, createdAt: at, demographicSnapshot: {}, calibrationGuess: null, dwellMs: 0, isShadow: false };

describe("canChangeVote", () => {
  it("allows a change up to 10s after the vote", () => {
    expect(canChangeVote(vote, t0 + CHANGE_SERVER_CEILING_MS)).toBe(true);
  });
  it("rejects after 10s", () => {
    expect(canChangeVote(vote, t0 + 10001)).toBe(false);
  });
  it("rejects once the change was used", () => {
    expect(canChangeVote({ ...vote, hasChangedVote: true }, t0 + 1000)).toBe(false);
  });
});
