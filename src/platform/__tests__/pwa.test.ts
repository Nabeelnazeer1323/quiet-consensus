import { describe, expect, it } from "vitest";
import { isSwBlockedHost } from "@/platform/pwa";

describe("offline worker host guard", () => {
  it("never runs in Lovable previews", () => {
    expect(isSwBlockedHost("id-preview--6af128ca-b914-4f5e-972e-44877bab0e14.lovable.app")).toBe(true);
    expect(isSwBlockedHost("preview-abc--x.lovable.app")).toBe(true);
    expect(isSwBlockedHost("foo.lovableproject.com")).toBe(true);
  });
  it("runs on the published app and custom domains", () => {
    expect(isSwBlockedHost("mirror.lovable.app")).toBe(false);
    expect(isSwBlockedHost("preview-v2--shop.example.com")).toBe(false);
  });
});
