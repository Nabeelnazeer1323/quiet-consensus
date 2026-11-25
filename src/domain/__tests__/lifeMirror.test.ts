import { describe, expect, it } from "vitest";
import { MOCK_QUESTIONS } from "@/data/mockQuestions";
import { findOutliers, outlierCopy } from "@/domain/lifeMirror";
import { buildRestoreUrl, consumeRestoreFragment } from "@/platform/restoreLink";
import { clearAllAppData, getStore, writeJSON } from "@/platform/storage";

const v = (questionId: string, optionId: string) => ({ questionId, optionId, votedAt: "" });

describe("Your Outliers", () => {
  it("lists only minority votes, strongest disagreement first, max 3", () => {
    const votes = {
      "q-imposter": v("q-imposter", "b"), // 29 → 71
      "q-faking-happy": v("q-faking-happy", "b"), // 26 → 74
      "q-rehearse-calls": v("q-rehearse-calls", "c"), // 15 → 85
      "q-safety-net": v("q-safety-net", "b"), // 62 majority → not an outlier
      "q-salary-talk": v("q-salary-talk", "a"), // 47 → 53
    };
    const out = findOutliers(MOCK_QUESTIONS, votes);
    expect(out.map((o) => o.question.id)).toEqual(["q-rehearse-calls", "q-faking-happy", "q-imposter"]);
    expect(outlierCopy(out[0]!)).toBe("You disagreed with 85% of your peers on");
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
