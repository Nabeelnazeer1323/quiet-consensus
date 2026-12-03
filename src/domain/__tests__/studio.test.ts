import { describe, expect, it } from "vitest";
import { MOCK_QUESTIONS } from "@/data/mockQuestions";
import { checkNeutrality, findSimilar, neutralize, validateDraft } from "@/domain/questionQuality";

describe("Question Studio checks", () => {
  it("flags loaded words and offers a neutral rewrite", () => {
    expect(checkNeutrality("Do you obviously hate Mondays, don't you agree?").map((f) => f.phrase).sort()).toEqual(["don't you agree", "hate", "obviously"]);
    expect(neutralize("Do you obviously hate Mondays, don't you agree?")).toBe("Do you dislike Mondays?");
  });
  it("flags a similar existing question", () => {
    expect(findSimilar("Have you felt unqualified for your job in the past year?", MOCK_QUESTIONS)?.id).toBe("q-felt-unqualified");
    expect(findSimilar("Would you rather live by the ocean or mountains?", MOCK_QUESTIONS)).toBeNull();
  });
  it("requires template, a real question and two different answers", () => {
    expect(validateDraft({ template: null, prompt: "short", optionA: "Yes", optionB: "yes" })).toHaveLength(3);
    expect(validateDraft({ template: "Have you ever...", prompt: "Have you ever cried at work?", optionA: "Yes", optionB: "No" })).toEqual([]);
  });
});
