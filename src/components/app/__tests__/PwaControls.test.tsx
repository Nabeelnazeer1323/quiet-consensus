import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PwaInstallButton } from "@/components/app/PwaControls";

const service = vi.hoisted(() => ({
  state: { installed: false, canPrompt: false, guide: "firefox-android", updateReady: false },
  install: vi.fn(async () => "guide"),
}));
vi.mock("@/services/pwaService", () => ({ pwaService: {
  subscribe: () => () => {},
  getSnapshot: () => service.state,
  getServerSnapshot: () => service.state,
  install: service.install,
} }));
beforeEach(() => { service.state = { installed: false, canPrompt: false, guide: "firefox-android", updateReady: false }; });

describe("install controls", () => {
  it("opens and closes manual instructions when no native prompt exists", async () => {
    render(<PwaInstallButton />);
    fireEvent.click(screen.getByRole("button", { name: "Install Mirror" }));
    await screen.findByRole("dialog");
    expect(service.install).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
  it("cannot request installation again in an installed app", () => {
    service.state = { ...service.state, installed: true };
    render(<PwaInstallButton />);
    expect(screen.getByRole("button")).toBeDisabled();
  });
});