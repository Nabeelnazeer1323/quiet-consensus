import { describe, expect, it } from "vitest";
import { topPerspective } from "../topPerspective";
import type { PerspectiveComment } from "@/types/domain";

const comments: PerspectiveComment[] = [
  { id: "yes-low", questionId: "q", optionId: "yes", authorHandle: "quiet-cedar-42", text: "Same here.", resonance: 3, createdAt: "2026-11-28" },
  { id: "no-high", questionId: "q", optionId: "no", authorHandle: "quiet-cedar-43", text: "Not for me.", resonance: 100, createdAt: "2026-11-28" },
  { id: "yes-top", questionId: "q", optionId: "yes", authorHandle: "quiet-cedar-44", text: "I feel this too.", resonance: 20, createdAt: "2026-11-28" },
];

describe("top perspective", () => {
  it("selects the highest resonance among comments matching the user's answer", () => {
    expect(topPerspective(comments, "yes")?.id).toBe("yes-top");
  });
  it("does not show another camp's comment when the user's camp is empty", () => {
    expect(topPerspective(comments, "other")).toBeUndefined();
  });
});