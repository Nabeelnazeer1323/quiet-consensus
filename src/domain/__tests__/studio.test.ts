import { describe, expect, it } from "vitest";
import { MOCK_QUESTIONS } from "@/data/mockQuestions";
import { buildFocusDeck } from "@/domain/focusDeck";
import { checkNeutrality, findSimilar, neutralize, validateDraft } from "@/domain/questionQuality";

describe("Builder placement", () => {
  it("puts the Builder card at position #5 of the Focus deck", () => {
    expect(buildFocusDeck(MOCK_QUESTIONS, new Set())[4]?.mood).toBe("builder");
  });
  it("keeps it at #5 even after earlier questions were answered", () => {
    const answered = new Set(MOCK_QUESTIONS.slice(0, 3).map((q) => q.id));
    expect(buildFocusDeck(MOCK_QUESTIONS, answered)[4]?.mood).toBe("builder");
  });
  it("puts it last when fewer than 5 questions remain", () => {
    const answered = new Set(MOCK_QUESTIONS.filter((q) => q.mood !== "builder").slice(0, 10).map((q) => q.id));
    const deck = buildFocusDeck(MOCK_QUESTIONS, answered);
    expect(deck.at(-1)?.mood).toBe("builder");
  });
});

describe("Question Studio checks", () => {
  it("flags loaded words and offers a neutral rewrite", () => {
    expect(checkNeutrality("Do you obviously hate Mondays, don't you agree?").map((f) => f.phrase).sort()).toEqual(["don't you agree", "hate", "obviously"]);
    expect(neutralize("Do you obviously hate Mondays, don't you agree?")).toBe("Do you dislike Mondays?");
  });
  it("flags a similar existing question", () => {
    expect(findSimilar("Have you ever felt imposter syndrome at work?", MOCK_QUESTIONS)?.id).toBe("q-imposter");
    expect(findSimilar("Would you rather live by the ocean or mountains?", MOCK_QUESTIONS)).toBeNull();
  });
  it("requires template, a real question and two different answers", () => {
    expect(validateDraft({ template: null, prompt: "short", optionA: "Yes", optionB: "yes" })).toHaveLength(3);
    expect(validateDraft({ template: "Have you ever...", prompt: "Have you ever cried at work?", optionA: "Yes", optionB: "No" })).toEqual([]);
  });
});
