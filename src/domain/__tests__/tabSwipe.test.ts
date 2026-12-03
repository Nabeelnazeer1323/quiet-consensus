import { describe, expect, it } from "vitest";
import { axisLock, isNearEdge, settleTab } from "@/domain/tabSwipe";

describe("tab swipe arbitration", () => {
  it("waits for a 12px deadzone, then locks to the dominant axis with a 1.3 ratio", () => {
    expect(axisLock(8, 2)).toBe("undecided");
    expect(axisLock(40, 10)).toBe("horizontal");
    expect(axisLock(26, 20)).toBe("vertical");
    expect(axisLock(2, 40)).toBe("vertical");
  });
  it("moves a tab past 30% of the width or on a flick, otherwise springs back", () => {
    expect(settleTab(0, -130, 400, 0.1, 3)).toBe(1);
    expect(settleTab(1, 130, 400, 0.1, 3)).toBe(0);
    expect(settleTab(1, -60, 400, 0.1, 3)).toBe(1);
    expect(settleTab(1, -60, 400, -0.9, 3)).toBe(2);
  });
  it("stops at the first and last tab", () => {
    expect(settleTab(0, 300, 400, 1, 3)).toBe(0);
    expect(settleTab(2, -300, 400, -1, 3)).toBe(2);
  });
  it("with four tabs, Mirror swipes on to Ask and Ask is the last tab", () => {
    expect(settleTab(2, -300, 400, -1, 4)).toBe(3);
    expect(settleTab(3, -300, 400, -1, 4)).toBe(3);
  });
  it("ignores starts within 24px of either edge", () => {
    expect(isNearEdge(10, 400)).toBe(true);
    expect(isNearEdge(390, 400)).toBe(true);
    expect(isNearEdge(200, 400)).toBe(false);
  });
});
