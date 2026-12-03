import { beforeEach, describe, expect, it } from "vitest";
import { MOCK_QUESTIONS } from "@/data/mockQuestions";
import { isMinorityVote, revealHeadline } from "@/domain/reveal";
import { clearAllAppData } from "@/platform/storage";
import { voteService } from "@/services/voteService";

beforeEach(() => clearAllAppData());

describe("voteService", () => {
  it("persists a vote and ignores a second vote on the same question", async () => {
    await voteService.castVote("p1", "q-cashier-twenty", "point-it-out");
    const again = await voteService.castVote("p1", "q-cashier-twenty", "say-nothing-and-leave");
    expect(again.optionId).toBe("point-it-out");
    expect((await voteService.listVotes("p1"))["q-cashier-twenty"]?.optionId).toBe("point-it-out");
  });

  it("keeps each persona's votes separate", async () => {
    await voteService.castVote("p1", "q-cashier-twenty", "point-it-out");
    expect(await voteService.listVotes("p2")).toEqual({});
  });
});

describe("reveal headline", () => {
  const imposter = MOCK_QUESTIONS.find((q) => q.id === "q-cashier-twenty")!; // 58 / 42
  const calls = MOCK_QUESTIONS.find((q) => q.id === "q-room-agrees")!; // 22 / 47 / 31
  it("majority, minority and plurality wording", () => {
    expect(revealHeadline(imposter, "point-it-out")).toBe("You're with the 58% majority.");
    expect(revealHeadline(imposter, "say-nothing-and-leave")).toBe("You're with 42% of people.");
    expect(revealHeadline(calls, "speak-up-right-away")).toBe("You're in the 22% secret minority.");
    expect(revealHeadline(calls, "bring-it-up-privately-later")).toBe("You're with the biggest group — 47%.");
    expect(isMinorityVote(imposter, "say-nothing-and-leave")).toBe(true);
    expect(isMinorityVote(imposter, "point-it-out")).toBe(false);
  });
});

describe("voteService.changeVote", () => {
  const votedAt = async () => Date.parse((await voteService.castVote("p1", "q-cashier-twenty", "point-it-out")).votedAt);

  it("replaces the vote in place once, keeping votedAt and the answered count", async () => {
    const t = await votedAt();
    const res = await voteService.changeVote("p1", { questionId: "q-cashier-twenty", newOptionId: "say-nothing-and-leave", now: t + 3000 });
    expect(res.status).toBe("changed");
    const votes = await voteService.listVotes("p1");
    expect(Object.keys(votes)).toEqual(["q-cashier-twenty"]);
    expect(votes["q-cashier-twenty"]).toMatchObject({ optionId: "say-nothing-and-leave", hasChangedVote: true, votedAt: new Date(t).toISOString() });
  });

  it("same option is a no-op that keeps the change available", async () => {
    const t = await votedAt();
    expect((await voteService.changeVote("p1", { questionId: "q-cashier-twenty", newOptionId: "point-it-out", now: t + 1000 })).status).toBe("noop");
    expect((await voteService.listVotes("p1"))["q-cashier-twenty"]?.hasChangedVote).toBeFalsy();
    expect((await voteService.changeVote("p1", { questionId: "q-cashier-twenty", newOptionId: "say-nothing-and-leave", now: t + 2000 })).status).toBe("changed");
  });

  it("rejects a second change", async () => {
    const t = await votedAt();
    await voteService.changeVote("p1", { questionId: "q-cashier-twenty", newOptionId: "say-nothing-and-leave", now: t + 1000 });
    const res = await voteService.changeVote("p1", { questionId: "q-cashier-twenty", newOptionId: "point-it-out", now: t + 2000 });
    expect(res.status).toBe("rejected");
    expect((await voteService.listVotes("p1"))["q-cashier-twenty"]?.optionId).toBe("say-nothing-and-leave");
  });

  it("rejects after the 10s ceiling", async () => {
    const t = await votedAt();
    const res = await voteService.changeVote("p1", { questionId: "q-cashier-twenty", newOptionId: "say-nothing-and-leave", now: t + 10001 });
    expect(res.status).toBe("rejected");
    expect((await voteService.listVotes("p1"))["q-cashier-twenty"]?.optionId).toBe("point-it-out");
  });

  it("rejects when there is no vote", async () => {
    expect((await voteService.changeVote("p1", { questionId: "q-cashier-twenty", newOptionId: "say-nothing-and-leave" })).status).toBe("rejected");
  });
});
