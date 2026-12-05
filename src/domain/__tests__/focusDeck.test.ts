import { describe, expect, it } from "vitest";
import { getFocusDeckState, shouldShowIntro } from "@/domain/focusDeck";
import type { Question } from "@/types/domain";

const q = (id: string) => ({ id }) as Question;
const pool = [q("a"), q("b"), q("c")];
const ids = (qs: Question[]) => qs.map((x) => x.id);

describe("getFocusDeckState", () => {
  it("0 answers: active with every question, and the intro shows", () => {
    const s = getFocusDeckState(pool, new Set());
    expect(s.mode).toBe("active");
    expect(ids(s.deck)).toEqual(["a", "b", "c"]);
    expect(shouldShowIntro(0)).toBe(true);
  });

  it("partial answers: active with unanswered only, in order", () => {
    const s = getFocusDeckState(pool, new Set(["b"]));
    expect(s.mode).toBe("active");
    expect(ids(s.deck)).toEqual(["a", "c"]);
  });

  it("all answered: review with the full pool in feed order", () => {
    const s = getFocusDeckState(pool, new Set(["c", "a", "b"]));
    expect(s.mode).toBe("review");
    expect(ids(s.deck)).toEqual(["a", "b", "c"]);
    expect(s.unansweredCount).toBe(0);
  });

  it("extra votes on other questions don't complete the batch", () => {
    const s = getFocusDeckState(pool, new Set(["a", "b", "x", "y", "z"]));
    expect(s.mode).toBe("active");
    expect(ids(s.deck)).toEqual(["c"]);
  });

  it("a new unanswered question arriving flips review back to active", () => {
    const answered = new Set(["a", "b", "c"]);
    expect(getFocusDeckState(pool, answered).mode).toBe("review");
    const s = getFocusDeckState([...pool, q("d")], answered);
    expect(s.mode).toBe("active");
    expect(ids(s.deck)).toEqual(["d"]);
  });

  it("an empty pool is never review", () => {
    expect(getFocusDeckState([], new Set(["a"])).mode).toBe("active");
  });
});
