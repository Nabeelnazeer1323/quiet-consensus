import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mock = vi.hoisted(() => ({
  options: null as null | { onNeedRefresh(): void; onRegisteredSW(url: string, registration: ServiceWorkerRegistration): void },
  updateSW: vi.fn(async () => {}),
}));
vi.mock("virtual:pwa-register", () => ({ registerSW: (options: NonNullable<typeof mock.options>) => {
  mock.options = options;
  return mock.updateSW;
} }));
beforeEach(() => {
  vi.resetModules();
  mock.options = null;
  mock.updateSW.mockClear();
  vi.stubEnv("PROD", true);
  Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: { addEventListener: vi.fn(), getRegistrations: async () => [] } });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });

describe("prompt-only updates", () => {
  it("never activates automatically, and calls updateSW(true) only on an explicit unblocked request", async () => {
    const pwa = await import("@/platform/pwa");
    const notify = vi.fn();
    pwa.registerServiceWorker(notify);
    await vi.waitFor(() => expect(mock.options).not.toBeNull());
    mock.options?.onNeedRefresh();
    expect(notify).toHaveBeenCalledWith(true);
    expect(mock.updateSW).not.toHaveBeenCalled();
    expect(pwa.requestAppRefresh()).toBe(false);
    pwa.setRefreshBlocked(false);
    expect(pwa.requestAppRefresh()).toBe(true);
    expect(mock.updateSW).toHaveBeenCalledExactlyOnceWith(true);
    expect(pwa.requestAppRefresh()).toBe(false);
  });
  it("checks visible resumes at most once per three minutes", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
    const listeners = vi.spyOn(document, "addEventListener");
    const pwa = await import("@/platform/pwa");
    pwa.registerServiceWorker();
    await vi.advanceTimersByTimeAsync(0);
    const update = vi.fn(async () => undefined);
    mock.options?.onRegisteredSW("/sw.js", { update } as unknown as ServiceWorkerRegistration);
    expect(update).toHaveBeenCalledTimes(1);
    const resume = listeners.mock.calls.find(([type]) => type === "visibilitychange")?.[1];
    const run = () => { if (typeof resume === "function") resume.call(document, new Event("visibilitychange")); };
    vi.setSystemTime(179_999);
    run();
    expect(update).toHaveBeenCalledTimes(1);
    vi.setSystemTime(180_000);
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden");
    run();
    expect(update).toHaveBeenCalledTimes(1);
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
    run();
    expect(update).toHaveBeenCalledTimes(2);
  });
});
