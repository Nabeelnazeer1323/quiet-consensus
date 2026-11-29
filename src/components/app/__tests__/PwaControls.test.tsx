import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PwaInstallButton, PwaUpdateNotice } from "@/components/app/PwaControls";

const service = vi.hoisted(() => ({
  state: { installed: false, canPrompt: false, guide: "firefox-android", updateReady: false },
  install: vi.fn(async () => "guide"),
  refresh: vi.fn(() => true),
  block: vi.fn(),
}));
vi.mock("@/services/pwaService", () => ({ pwaService: {
  subscribe: () => () => {}, getSnapshot: () => service.state, getServerSnapshot: () => service.state,
  install: service.install, requestRefresh: service.refresh, setRefreshBlocked: service.block,
} }));
beforeEach(() => {
  service.state = { installed: false, canPrompt: false, guide: "firefox-android", updateReady: false };
  vi.clearAllMocks();
});
describe("quiet installation", () => {
  it("toggles the inline guide without invoking a browser popup", () => {
    render(<PwaInstallButton />);
    expect(service.install).not.toHaveBeenCalled();
    const row = screen.getByRole("button", { name: "Install app" });
    fireEvent.click(row);
    expect(row).toHaveAttribute("aria-expanded", "true");
    expect(service.install).not.toHaveBeenCalled();
    fireEvent.click(row);
    expect(row).toHaveAttribute("aria-expanded", "false");
  });
  it("hides the row when installed", () => {
    service.state.installed = true;
    render(<PwaInstallButton />);
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("hides the row on unsupported desktops", () => {
    service.state.guide = "browser";
    render(<PwaInstallButton />);
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("invokes a captured Chromium prompt only after tapping", () => {
    service.state.canPrompt = true;
    render(<PwaInstallButton />);
    expect(service.install).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Install app" }));
    expect(service.install).toHaveBeenCalledTimes(1);
  });
});
describe("optional refresh", () => {
  it("dismisses without activating the update", () => {
    service.state.updateReady = true;
    render(<PwaUpdateNotice blocked={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Dismiss update" }));
    expect(service.refresh).not.toHaveBeenCalled();
    expect(screen.queryByRole("status")).toBeNull();
  });
  it("disables refresh during unfinished work", () => {
    service.state.updateReady = true;
    render(<PwaUpdateNotice blocked />);
    expect(screen.getByRole("button", { name: "Refresh" })).toBeDisabled();
  });
});
