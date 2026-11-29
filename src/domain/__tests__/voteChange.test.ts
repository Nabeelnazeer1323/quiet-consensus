import { describe, expect, it } from "vitest";
import { canChangeVote, CHANGE_SERVER_CEILING_MS } from "@/domain/voteChange";

const t0 = Date.parse("2026-01-01T00:00:00.000Z");
const vote = { questionId: "q", optionId: "a", votedAt: new Date(t0).toISOString() };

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
