import { afterEach, describe, expect, it, vi } from "vitest";
import { observeInstall, promptInstall } from "@/platform/pwa";

afterEach(() => vi.restoreAllMocks());

describe("browser installation adapter", () => {
  it("captures a native prompt and never reuses it after dismissal", async () => {
    const changed = vi.fn();
    const stop = observeInstall(changed);
    const event = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
      prompt: vi.fn(async () => {}),
      userChoice: Promise.resolve({ outcome: "dismissed" }),
    });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(event.prompt).not.toHaveBeenCalled();
    expect(changed).toHaveBeenLastCalledWith(expect.objectContaining({ canPrompt: true }));
    expect(await promptInstall()).toBe("dismissed");
    expect(event.prompt).toHaveBeenCalledTimes(1);
    expect(await promptInstall()).toBe("guide");
    stop();
  });
  it("marks an installed app and stops offering a prompt", () => {
    const changed = vi.fn();
    const stop = observeInstall(changed);
    window.dispatchEvent(new Event("appinstalled"));
    expect(changed).toHaveBeenLastCalledWith(expect.objectContaining({ installed: true, canPrompt: false }));
    stop();
  });
  it("detects standalone display mode", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as unknown as MediaQueryList);
    const changed = vi.fn();
    const stop = observeInstall(changed);
    expect(changed).toHaveBeenLastCalledWith(expect.objectContaining({ installed: true }));
    stop();
  });
  it("detects iOS standalone mode without display-mode support", () => {
    Object.defineProperty(navigator, "standalone", { configurable: true, value: true });
    const changed = vi.fn();
    const stop = observeInstall(changed);
    expect(changed).toHaveBeenLastCalledWith(expect.objectContaining({ installed: true }));
    stop();
    Reflect.deleteProperty(navigator, "standalone");
  });
});