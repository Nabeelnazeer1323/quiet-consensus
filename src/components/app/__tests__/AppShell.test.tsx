import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { AppShell } from "@/components/app/AppShell";
import { clearAllAppData, readJSON } from "@/platform/storage";

beforeEach(() => clearAllAppData());

describe("App shell", () => {
  it("toggles between Focus and Stream", () => {
    render(<AppShell />);
    expect(screen.getByTestId("view-focus")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "Stream" }));
    expect(screen.getByTestId("view-stream")).toBeInTheDocument();
  });

  it("applies and persists a chosen theme", async () => {
    render(<AppShell />);
    fireEvent.click(screen.getByLabelText(/Life Mirror/));
    fireEvent.click(await screen.findByRole("button", { name: "Editorial Paper" }));
    expect(document.documentElement.dataset["theme"]).toBe("editorial-paper");
    expect(readJSON("pref.theme", "")).toBe("editorial-paper");
  });

  it("silently creates an anonymous handle with no login wall", async () => {
    render(<AppShell />);
    fireEvent.click(screen.getByLabelText(/Life Mirror/));
    expect(await screen.findByText(/^[a-z]+-[a-z]+-\d{2}$/)).toBeInTheDocument();
    expect(screen.queryByText(/email address|password|sign up/i)).toBeNull();
  });
});
