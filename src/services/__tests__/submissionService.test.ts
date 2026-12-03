import { beforeEach, describe, expect, it } from "vitest";
import { personaKey, writeJSON } from "@/platform/storage";
import { submissionService } from "@/services/submissionService";

const base = { template: "Would you rather", prompt: "Tea or coffee?", options: ["Tea", "Coffee"] as [string, string] };

describe("submissionService.createWithAnswer", () => {
  beforeEach(() => localStorage.clear());

  it("refuses to save without an answer and writes nothing", async () => {
    await expect(submissionService.createWithAnswer("p1", { ...base, answerIndex: null })).rejects.toThrow();
    expect(await submissionService.list("p1")).toEqual([]);
  });

  it("refuses an answer outside the two choices", async () => {
    await expect(submissionService.createWithAnswer("p1", { ...base, answerIndex: 2 })).rejects.toThrow();
    expect(await submissionService.list("p1")).toEqual([]);
  });

  it("saves the question and its answer together", async () => {
    const item = await submissionService.createWithAnswer("p1", { ...base, answerIndex: 1 });
    const [saved] = await submissionService.list("p1");
    expect(saved).toEqual(item);
    expect(saved?.myAnswer).toBe(1);
    expect(saved?.createdAt).toBeTruthy();
  });

  it("still loads older records saved without an answer", async () => {
    writeJSON(personaKey("p1", "submissions"), [{ id: "old", ...base, submittedAt: "2026-01-01T00:00:00.000Z", status: "submitted-for-batch-2" }]);
    const [old] = await submissionService.list("p1");
    expect(old?.id).toBe("old");
    expect(old?.myAnswer).toBeUndefined();
  });
});
