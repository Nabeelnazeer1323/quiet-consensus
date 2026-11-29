import { afterEach, describe, expect, it, vi } from "vitest";
import { isSwBlockedHost, registerServiceWorker } from "@/platform/pwa";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("published-app updates", () => {
  it("registers without an HTTP cache and checks on resume at most every three minutes", async () => {
    vi.stubEnv("PROD", true);
    const update = vi.fn(async () => {});
    const register = vi.fn(async () => ({ update }));
    Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: { register } });
    Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" });
    const now = vi.spyOn(Date, "now").mockReturnValue(0);

    registerServiceWorker();
    await Promise.resolve();
    expect(register).toHaveBeenCalledWith("/sw.js", { scope: "/", updateViaCache: "none" });
    expect(update).toHaveBeenCalledTimes(1);

    document.dispatchEvent(new Event("visibilitychange"));
    expect(update).toHaveBeenCalledTimes(1);
    now.mockReturnValue(180_000);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(update).toHaveBeenCalledTimes(2);
  });
});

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
