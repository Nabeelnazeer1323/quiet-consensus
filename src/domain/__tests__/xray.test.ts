import { describe, expect, it } from "vitest";
import { MOCK_QUESTIONS } from "@/data/mockQuestions";
import { buildXRayRows, lockedCopy, XRAY_DIMENSIONS } from "@/domain/xray";

const q = (id: string) => MOCK_QUESTIONS.find((x) => x.id === id)!;

describe("X-Ray rows", () => {
  it("every under-10 slice in every question and dimension becomes a locked row with no numbers", () => {
    let locked = 0;
    for (const question of MOCK_QUESTIONS) {
      for (const d of XRAY_DIMENSIONS) {
        const rows = buildXRayRows(question, d.id, question.options[0]!.id, undefined);
        const slices = question.breakdowns[d.id] ?? [];
        rows.forEach((r, i) => {
          if (slices[i]!.sampleSize < 10) {
            expect(r.kind).toBe("locked");
            expect("slice" in r).toBe(false);
            locked++;
          } else expect(r.kind).toBe("visible");
        });
      }
    }
    expect(locked).toBeGreaterThanOrEqual(2);
  });

  it("locked copy counts the votes still needed", () => {
    const rows = buildXRayRows(q("q-phones-private"), "age_bracket", "yes", undefined); // 56+ has 3 votes
    const other = rows.find((r) => r.kind === "locked")!;
    expect(other.kind === "locked" && lockedCopy(other.needed)).toBe("Gathering 7 more votes in this group to protect anonymity");
  });

  it("flags only one slice when two diverge equally", () => {
    const base = q("q-cashier-twenty");
    const tie = { ...base, distribution: { "point-it-out": 50, "say-nothing-and-leave": 50 }, breakdowns: { age_bracket: [
      { label: "A", value: 1, sampleSize: 50, distribution: { "point-it-out": 40, "say-nothing-and-leave": 60 } },
      { label: "B", value: 2, sampleSize: 50, distribution: { "point-it-out": 60, "say-nothing-and-leave": 40 } },
    ] } };
    const rows = buildXRayRows(tie, "age_bracket", "point-it-out", undefined);
    expect(rows.filter((r) => r.kind === "visible" && r.isMaxDivergence)).toHaveLength(1);
  });

  it("marks your cohort and flags the single biggest divergence", () => {
    const question = q("q-cashier-twenty");
    const rows = buildXRayRows(question, "age_bracket", "point-it-out", { age_bracket: 2 });
    const visible = rows.filter((r) => r.kind === "visible");
    const flagged = visible.filter((r) => r.isMaxDivergence);
    expect(flagged).toHaveLength(1);
    const maxDelta = Math.max(...visible.map((r) => r.delta));
    expect(flagged[0]!.delta).toBe(maxDelta);
    const mine = rows.find((r) => r.isYou);
    expect(mine?.kind === "visible" && mine.slice.label).toBe("25–31");
  });
});
