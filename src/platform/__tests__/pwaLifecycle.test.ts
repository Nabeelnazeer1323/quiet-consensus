import { afterEach, describe, expect, it, vi } from "vitest";

const worker = vi.hoisted(() => ({
  handlers: new Map<string, (event: { isUpdate?: boolean }) => void>(),
  register: vi.fn(async () => undefined),
  update: vi.fn(async () => {}),
  activate: vi.fn(),
  reload: vi.fn(),
}));
vi.mock("@/platform/download", () => ({ reloadCurrentApp: worker.reload }));
vi.mock("workbox-window", () => ({ Workbox: class {
  addEventListener(type: string, handler: (event: { isUpdate?: boolean }) => void) { worker.handlers.set(type, handler); }
  register = worker.register;
  update = worker.update;
  messageSkipWaiting = worker.activate;
} }));

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

describe("published update lifecycle", () => {
  it("keeps active work intact, offers manual refresh, then reloads once when safely backgrounded", async () => {
    vi.resetModules();
    vi.stubEnv("PROD", true);
    vi.useFakeTimers();
    vi.spyOn(document, "hidden", "get").mockReturnValue(false);
    Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: { getRegistrations: async () => [] } });
    const pwa = await import("@/platform/pwa");
    const notify = vi.fn();
    pwa.registerServiceWorker(notify);
    await vi.advanceTimersByTimeAsync(0);
    pwa.setRefreshBlocked(false);
    worker.handlers.get("controlling")?.({ isUpdate: false });
    expect(notify).not.toHaveBeenCalled();

    worker.handlers.get("controlling")?.({ isUpdate: true });
    expect(notify).toHaveBeenCalledWith(true);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(worker.reload).not.toHaveBeenCalled();

    pwa.setRefreshBlocked(true); // pending save or open Question Studio
    expect(pwa.requestAppRefresh()).toBe(false);
    vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(worker.reload).not.toHaveBeenCalled();
    vi.spyOn(document, "hidden", "get").mockReturnValue(false);
    pwa.setRefreshBlocked(false);
    window.dispatchEvent(new Event("pointerdown"));
    vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    document.dispatchEvent(new Event("visibilitychange"));
    await vi.advanceTimersByTimeAsync(29_999);
    expect(worker.reload).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(worker.reload).toHaveBeenCalledTimes(1);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(worker.reload).toHaveBeenCalledTimes(1);
  });
  it("activates a waiting release only after a permitted refresh request", async () => {
    vi.resetModules();
    worker.handlers.clear();
    worker.reload.mockClear();
    worker.activate.mockClear();
    vi.stubEnv("PROD", true);
    vi.useFakeTimers();
    vi.spyOn(document, "hidden", "get").mockReturnValue(false);
    Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: { getRegistrations: async () => [] } });
    const pwa = await import("@/platform/pwa");
    const notify = vi.fn();
    pwa.registerServiceWorker(notify);
    await vi.advanceTimersByTimeAsync(0);
    worker.handlers.get("waiting")?.({ isUpdate: true });
    expect(notify).toHaveBeenCalledWith(true);
    expect(pwa.requestAppRefresh()).toBe(false);
    expect(worker.activate).not.toHaveBeenCalled();
    pwa.setRefreshBlocked(false);
    expect(pwa.requestAppRefresh()).toBe(true);
    expect(worker.activate).toHaveBeenCalledTimes(1);
    expect(worker.reload).not.toHaveBeenCalled();
    worker.handlers.get("controlling")?.({ isUpdate: true });
    expect(worker.reload).toHaveBeenCalledTimes(1);
  });
});