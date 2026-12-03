import { describe, expect, it } from "vitest";
import { nextJourneyCue } from "@/domain/journeyCues";
import { EMPTY_JOURNEY } from "@/platform/journeyCues";

const ctx = { answered: 1, view: "focus" as const, overlayOpen: false };
const done = (over: Partial<typeof EMPTY_JOURNEY>) => ({ ...EMPTY_JOURNEY, ...over });

describe("nextJourneyCue", () => {
  it("nothing before the first answer", () => expect(nextJourneyCue(EMPTY_JOURNEY, { ...ctx, answered: 0 })).toBeNull());
  it("next-question cue first, and it outranks the rest", () => {
    expect(nextJourneyCue(EMPTY_JOURNEY, ctx)).toBe("nextQuestion");
    expect(nextJourneyCue(EMPTY_JOURNEY, { ...ctx, answered: 5 })).toBe("nextQuestion");
  });
  it("perspectives cue on answers 2–3 only", () => {
    const f = done({ hasAdvancedFocusCard: true });
    expect(nextJourneyCue(f, { ...ctx, answered: 2 })).toBe("perspectives");
    expect(nextJourneyCue(f, { ...ctx, answered: 3 })).toBe("perspectives");
    expect(nextJourneyCue(f, { ...ctx, answered: 4 })).toBe("tabs");
  });
  it("tabs from answer 4, mirror from answer 10", () => {
    const f = done({ hasAdvancedFocusCard: true, hasOpenedPerspectives: true });
    expect(nextJourneyCue(f, { ...ctx, answered: 3 })).toBeNull();
    expect(nextJourneyCue(f, { ...ctx, answered: 4 })).toBe("tabs");
    expect(nextJourneyCue({ ...f, hasSwitchedTab: true }, { ...ctx, answered: 4 })).toBeNull();
    expect(nextJourneyCue({ ...f, hasSwitchedTab: true }, { ...ctx, answered: 9 })).toBeNull();
    expect(nextJourneyCue({ ...f, hasSwitchedTab: true }, { ...ctx, answered: 10 })).toBe("mirror");
    expect(nextJourneyCue({ ...f, hasSwitchedTab: true }, { ...ctx, answered: 10, view: "mirror" })).toBeNull();
  });
  it("silent while an overlay is open or a sheet claimed the vote", () => {
    expect(nextJourneyCue(EMPTY_JOURNEY, { ...ctx, overlayOpen: true })).toBeNull();
    expect(nextJourneyCue(EMPTY_JOURNEY, { ...ctx, voteClaimed: true })).toBeNull();
  });
});
