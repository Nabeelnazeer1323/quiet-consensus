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
    const rows = buildXRayRows(q("q-behind-peers"), "industry", "a", undefined);
    const other = rows.find((r) => r.kind === "locked")!;
    expect(other.kind === "locked" && lockedCopy(other.needed)).toBe("Gathering 4 more votes in this group to protect anonymity");
  });

  it("flags only one slice when two diverge equally", () => {
    // q-imposter Yes: global 71; 18–24 = 64 and 32–40 = 78 both differ by 7
    const rows = buildXRayRows(q("q-imposter"), "age", "a", undefined);
    expect(rows.filter((r) => r.kind === "visible" && r.isMaxDivergence)).toHaveLength(1);
  });

  it("marks your cohort and flags the single biggest divergence", () => {
    const rows = buildXRayRows(q("q-four-day-week"), "age", "a", { ageBracket: "25–31" });
    // global 36; slices 24/33/45/56 → 41+ diverges most (20)
    const flagged = rows.filter((r) => r.kind === "visible" && r.isMaxDivergence);
    expect(flagged).toHaveLength(1);
    expect(flagged[0]!.kind === "visible" && flagged[0]!.slice.label).toBe("41+");
    expect(rows.find((r) => r.isYou)?.kind === "visible" && (rows.find((r) => r.isYou) as { slice: { label: string } }).slice.label).toBe("25–31");
  });
});
