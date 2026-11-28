import { describe, expect, it } from "vitest";
import { analysisFact } from "@/domain/reveal";

describe("analysisFact", () => {
  it("strips a legacy 'Plot Twist:' label so only the fact shows", () => {
    expect(
      analysisFact("Plot Twist: Tech workers share salaries twice as often as Finance workers."),
    ).toBe("Tech workers share salaries twice as often as Finance workers.");
  });

  it("strips the label in any casing, spacing or separator", () => {
    expect(analysisFact("plot twist — People living alone have the most unread texts.")).toBe(
      "People living alone have the most unread texts.",
    );
    expect(analysisFact("  PLOT TWIST - Renters are 1.6x more likely to have the cushion. ")).toBe(
      "Renters are 1.6x more likely to have the cushion.",
    );
  });

  it("leaves an already-clean fact untouched", () => {
    expect(analysisFact("18–24s feel guilty far more often — 61% vs 40% for 32–40s.")).toBe(
      "18–24s feel guilty far more often — 61% vs 40% for 32–40s.",
    );
  });
});
