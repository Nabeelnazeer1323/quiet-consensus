import { describe, expect, it } from "vitest";
import { canAutoRefresh, installGuideFor } from "@/domain/pwa";

describe("safe automatic refresh", () => {
  it("waits until the app is in the background", () => {
    expect(canAutoRefresh({ background: false, idleMs: 60_000, blocked: false })).toBe(false);
    expect(canAutoRefresh({ background: true, idleMs: 60_000, blocked: false })).toBe(true);
  });
  it("requires thirty seconds without interaction", () => {
    expect(canAutoRefresh({ background: true, idleMs: 29_999, blocked: false })).toBe(false);
    expect(canAutoRefresh({ background: true, idleMs: 30_000, blocked: false })).toBe(true);
  });
  it("never refreshes during drafts or saves", () => {
    expect(canAutoRefresh({ background: true, idleMs: 60_000, blocked: true })).toBe(false);
  });
});

describe("non-Chromium install guidance", () => {
  it("uses Firefox's manual Android installation", () => expect(installGuideFor("Mozilla/5.0 Android Firefox/145.0")).toBe("firefox-android"));
  it("does not promise native Firefox desktop installation", () => expect(installGuideFor("Mozilla/5.0 Windows Firefox/145.0")).toBe("firefox-desktop"));
  it("uses iOS home-screen guidance even for Firefox", () => expect(installGuideFor("Mozilla/5.0 iPhone FxiOS/145.0")).toBe("ios"));
  it("recognizes iPads using desktop user agents", () => expect(installGuideFor("Mozilla/5.0 Macintosh Safari/605.1", true)).toBe("ios"));
});