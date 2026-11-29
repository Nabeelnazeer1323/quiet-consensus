import { describe, expect, it } from "vitest";
import { installGuideFor, shouldCheckUpdate } from "@/domain/pwa";

describe("update check throttling", () => {
  it("checks initially and then only after three minutes", () => {
    expect(shouldCheckUpdate(0, null)).toBe(true);
    expect(shouldCheckUpdate(179_999, 0)).toBe(false);
    expect(shouldCheckUpdate(180_000, 0)).toBe(true);
  });
});
describe("inline installation guide selection", () => {
  it("supports Firefox Android", () => expect(installGuideFor("Mozilla Android Firefox/145.0")).toBe("firefox-android"));
  it("leaves unsupported Firefox desktops without a guide", () => expect(installGuideFor("Mozilla Windows Firefox/145.0")).toBe("browser"));
  it("supports iOS Safari", () => expect(installGuideFor("Mozilla iPhone Version/18 Safari/605.1")).toBe("ios"));
  it("does not offer Safari instructions inside Firefox iOS", () => expect(installGuideFor("Mozilla iPhone FxiOS/145.0 Safari/605.1")).toBe("browser"));
  it("recognizes Safari on iPads with desktop agents", () => expect(installGuideFor("Mozilla Macintosh Safari/605.1", true)).toBe("ios"));
});
