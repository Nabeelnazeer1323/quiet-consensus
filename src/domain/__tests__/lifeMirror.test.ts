import { describe, expect, it } from "vitest";
import { MOCK_QUESTIONS } from "@/data/mockQuestions";
import type { VoteResult } from "@/types/domain";
import { findOutliers, outlierCopy } from "@/domain/lifeMirror";
import { buildRestoreUrl, consumeRestoreFragment } from "@/platform/restoreLink";
import { clearAllAppData, getStore, writeJSON } from "@/platform/storage";

const v = (questionId: string, optionId: string): VoteResult => ({
  questionId, optionId, userId: "p", votedAt: "", createdAt: "", demographicSnapshot: {}, calibrationGuess: null, dwellMs: 0, isShadow: false,
});

describe("Your Outliers", () => {
  it("lists only minority votes, strongest disagreement first, max 3", () => {
    const votes = {
      "q-cashier-twenty": v("q-cashier-twenty", "say-nothing-and-leave"), // 42 → 58
      "q-relieved-cancel": v("q-relieved-cancel", "no"), // 21 → 79
      "q-compare-progress": v("q-compare-progress", "no"), // 24 → 76
      "q-felt-unqualified": v("q-felt-unqualified", "yes"), // 66 majority → not an outlier
      "q-know-death-date": v("q-know-death-date", "yes"), // 36 → 64
    };
    const out = findOutliers(MOCK_QUESTIONS, votes);
    expect(out.map((o) => o.question.id)).toEqual(["q-relieved-cancel", "q-compare-progress", "q-know-death-date"]);
    expect(outlierCopy(out[0]!)).toBe("You disagreed with 79% of your peers on");
  });
});

describe("restore link", () => {
  it("uses a hash fragment, never a query param", () => {
    expect(buildRestoreUrl("https://x.app", "a-b-c-d-e")).toBe("https://x.app/#restore=a-b-c-d-e");
  });
  it("reads the passphrase once and scrubs it from the address bar", () => {
    window.history.replaceState(null, "", "/#restore=velvet-harbor-citrus-lantern-echo");
    expect(consumeRestoreFragment()).toBe("velvet-harbor-citrus-lantern-echo");
    expect(window.location.hash).toBe("");
    expect(window.location.href).not.toContain("velvet");
    expect(consumeRestoreFragment()).toBeNull();
  });
});

describe("clear all local data", () => {
  it("removes every app key and leaves other sites' keys alone", () => {
    writeJSON("identity.vault.v1", { a: 1 });
    writeJSON("persona.x.votes", {});
    getStore().set("other-app", "keep");
    clearAllAppData();
    expect(getStore().keys().filter((k) => k.startsWith("aqa."))).toEqual([]);
    expect(getStore().get("other-app")).toBe("keep");
    getStore().remove("other-app");
  });
});
