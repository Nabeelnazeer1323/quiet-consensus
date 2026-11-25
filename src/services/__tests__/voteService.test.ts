import { beforeEach, describe, expect, it } from "vitest";
import { MOCK_QUESTIONS } from "@/data/mockQuestions";
import { isMinorityVote, revealHeadline } from "@/domain/reveal";
import { clearAllAppData } from "@/platform/storage";
import { voteService } from "@/services/voteService";

beforeEach(() => clearAllAppData());

describe("voteService", () => {
  it("persists a vote and ignores a second vote on the same question", async () => {
    await voteService.castVote("p1", "q-imposter", "a");
    const again = await voteService.castVote("p1", "q-imposter", "b");
    expect(again.optionId).toBe("a");
    expect((await voteService.listVotes("p1"))["q-imposter"]?.optionId).toBe("a");
  });

  it("keeps each persona's votes separate", async () => {
    await voteService.castVote("p1", "q-imposter", "a");
    expect(await voteService.listVotes("p2")).toEqual({});
  });
});

describe("reveal headline", () => {
  const imposter = MOCK_QUESTIONS.find((q) => q.id === "q-imposter")!; // 71 / 29
  const calls = MOCK_QUESTIONS.find((q) => q.id === "q-rehearse-calls")!; // 41 / 44 / 15
  it("majority, minority and plurality wording", () => {
    expect(revealHeadline(imposter, "a")).toBe("You're with the 71% majority.");
    expect(revealHeadline(imposter, "b")).toBe("You're with 29% of people.");
    expect(revealHeadline(calls, "c")).toBe("You're in the 15% secret minority.");
    expect(revealHeadline(calls, "b")).toBe("You're with the biggest group — 44%.");
    expect(isMinorityVote(imposter, "b")).toBe(true);
    expect(isMinorityVote(imposter, "a")).toBe(false);
  });
});
