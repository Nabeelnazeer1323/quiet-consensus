import { beforeEach, describe, expect, it } from "vitest";
import { clearAllAppData } from "@/platform/storage";
import { journeyService } from "@/services/journeyService";

beforeEach(() => clearAllAppData());

describe("journeyService", () => {
  it("persists flags and resets them", () => {
    journeyService.markDone("hasOpenedPerspectives");
    expect(journeyService.load().hasOpenedPerspectives).toBe(true);
    expect(journeyService.reset().hasOpenedPerspectives).toBe(false);
  });
  it("Clear All Local Data wipes the flags", () => {
    journeyService.markDone("hasSwitchedTab");
    clearAllAppData();
    expect(journeyService.load().hasSwitchedTab).toBe(false);
  });
});
