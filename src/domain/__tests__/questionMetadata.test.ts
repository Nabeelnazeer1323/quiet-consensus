import { describe, expect, it } from "vitest";
import { MOCK_QUESTIONS } from "@/data/mockQuestions";
import { STEALTH_LAST_INDEX, TENSION_GAP, sequenceFeed } from "@/domain/feedSequencer";
import { plotTwistFor } from "@/domain/plotTwist";
import { contextKeys, pctExcludingEscape, stealthUpdate } from "@/domain/stealthProfile";
import { findContradictions } from "@/domain/tensions";
import { scoreTraits } from "@/domain/traits";
import type { Question, VoteResult } from "@/types/domain";

const q = (id: string) => MOCK_QUESTIONS.find((x) => x.id === id)!;
const v = (questionId: string, optionId: string): VoteResult => ({
  questionId, optionId, userId: "p", votedAt: "", createdAt: "", demographicSnapshot: {}, calibrationGuess: null, dwellMs: 0, isShadow: false,
});
const votesOf = (pairs: [string, string][]) => Object.fromEntries(pairs.map(([id, o]) => [id, v(id, o)]));

describe("feed sequencer", () => {
  const feed = sequenceFeed(MOCK_QUESTIONS);
  it("keeps all 50 cards", () => expect(new Set(feed.map((x) => x.id)).size).toBe(50));
  it("cards #1 and #2 are never profile cards", () => {
    expect(feed[0]!.isStealthProfile).toBeFalsy();
    expect(feed[1]!.isStealthProfile).toBeFalsy();
  });
  it("spreads the 10 profile cards across positions 3–28, never back-to-back", () => {
    const pos = feed.flatMap((x, i) => (x.isStealthProfile ? [i] : []));
    expect(pos).toHaveLength(10);
    expect(Math.min(...pos)).toBeGreaterThanOrEqual(2);
    expect(Math.max(...pos)).toBeLessThanOrEqual(STEALTH_LAST_INDEX);
    for (let i = 1; i < pos.length; i++) expect(pos[i]! - pos[i - 1]!).toBeGreaterThanOrEqual(2);
  });
  it("keeps cards sharing a tensionId at least 10 apart", () => {
    const seen = new Map<string, number>();
    feed.forEach((x, i) => {
      if (!x.tensionId) return;
      const prev = seen.get(x.tensionId);
      if (prev !== undefined) expect(i - prev, x.tensionId).toBeGreaterThanOrEqual(TENSION_GAP);
      seen.set(x.tensionId, i);
    });
    expect(seen.size).toBe(6);
  });
  it("is deterministic", () => expect(sequenceFeed(MOCK_QUESTIONS).map((x) => x.id)).toEqual(feed.map((x) => x.id)));
});

describe("stealth profiling", () => {
  it("a profile card answer becomes a profile value; other cards and escape hatches write nothing", () => {
    expect(stealthUpdate(q("q-income-relative"), "above-average")).toEqual({ income_relative: 4 });
    expect(stealthUpdate(q("q-work-arrangement"), "not-currently-working")).toBeNull();
    expect(stealthUpdate(q("q-cashier-twenty"), "point-it-out")).toBeNull();
  });
  it("escape hatches leave the calibration denominator", () => {
    // 66 yes / 24 no / 10 not working → 66 / 90
    expect(Math.round(pctExcludingEscape(q("q-felt-unqualified"), "yes"))).toBe(73);
  });
  it("Your Context lists only the keys already given", () => {
    expect(contextKeys({ area_type: 1, age_bracket: 2 })).toEqual(["age_bracket", "area_type"]);
    expect(contextKeys(undefined)).toEqual([]);
  });
});

describe("trait spectrums", () => {
  it("sums weights per axis and normalises to −100…+100", () => {
    const s = scoreTraits(MOCK_QUESTIONS, votesOf([["q-trust-earned-back", "5"], ["q-two-am-call", "4"]]));
    expect(s.security).toBe(100);
    const t = scoreTraits(MOCK_QUESTIONS, votesOf([["q-trust-earned-back", "1"], ["q-two-am-call", "4"]]));
    expect(t.security).toBe(0);
  });
  it("ignores escape-hatch answers", () => {
    expect(scoreTraits(MOCK_QUESTIONS, votesOf([["q-felt-unqualified", "not-currently-working"]])).security).toBe(0);
  });
});

describe("Principle vs. Behavior", () => {
  it("flags a pair only when Yes was picked on both the ideal and the behavior card", () => {
    const both = findContradictions(MOCK_QUESTIONS, votesOf([["q-phones-private", "yes"], ["q-checked-partner-phone", "yes"]]));
    expect(both.map((c) => c.tensionId)).toEqual(["partner_privacy"]);
    expect(both[0]!.ideal.answer).toBe("Yes");
    expect(findContradictions(MOCK_QUESTIONS, votesOf([["q-phones-private", "yes"], ["q-checked-partner-phone", "no"]]))).toEqual([]);
    expect(findContradictions(MOCK_QUESTIONS, votesOf([["q-phones-private", "yes"]]))).toEqual([]);
  });
});

describe("plot twists", () => {
  const card: Question = {
    ...q("q-four-day-pay-cut"),
    distribution: { yes: 40, no: 50, "not-currently-working": 10 },
    breakdowns: {
      income_relative: [
        { label: "Average", value: 3, sampleSize: 100, distribution: { yes: 40, no: 50, "not-currently-working": 10 } },
        { label: "Above", value: 4, sampleSize: 100, distribution: { yes: 20, no: 74, "not-currently-working": 6 } },
        { label: "Top tier", value: 5, sampleSize: 100, distribution: { yes: 20, no: 74, "not-currently-working": 6 } },
      ],
      housing_status: [],
    },
  };
  it("ladder: compares you with people above you, using the option's story phrase", () => {
    expect(plotTwistFor(card, "no", { income_relative: 3 })).toBe("74% of people earning more than you would rather keep the pay — vs 50% overall.");
  });
  it("falls back to the most divergent slice without a profile", () => {
    expect(plotTwistFor(card, "no", undefined)).toBe("Among people earning above average, 74% would rather keep the pay — vs 50% overall.");
  });
  it("opposite: compares you with everyone not in your group", () => {
    const opp: Question = {
      ...card,
      breakdowns: {
        relationship_status: [
          { label: "Single", value: "single", sampleSize: 100, distribution: { yes: 60, no: 30, "not-currently-working": 10 } },
          { label: "Long-term", value: "partnered", sampleSize: 100, distribution: { yes: 30, no: 60, "not-currently-working": 10 } },
        ],
      },
    };
    expect(plotTwistFor(opp, "yes", { relationship_status: "single" })).toBe("30% of people who aren't single would take the pay cut — vs 40% overall.");
  });
});
