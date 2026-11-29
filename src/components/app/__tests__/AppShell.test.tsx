import { fireEvent, screen } from "@testing-library/react";
import { renderApp } from "@/test/renderApp";
import { beforeEach, describe, expect, it } from "vitest";
import { clearAllAppData, readJSON } from "@/platform/storage";

beforeEach(() => clearAllAppData());

describe("App shell", () => {
  it("toggles between Focus and Stream", async () => {
    renderApp();
    expect(await screen.findByTestId("view-focus")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "Stream" }));
    expect(screen.getByTestId("view-stream")).toBeInTheDocument();
  });

  it("applies and persists a chosen theme", async () => {
    renderApp();
    fireEvent.click(await screen.findByLabelText("Open settings"));
    fireEvent.click(await screen.findByRole("button", { name: "Editorial Paper" }));
    expect(document.documentElement.dataset["theme"]).toBe("editorial-paper");
    expect(readJSON("pref.theme", "")).toBe("editorial-paper");
  });

  it("silently creates an anonymous handle with no login wall", async () => {
    renderApp();
    fireEvent.click(await screen.findByLabelText("Open settings"));
    expect((await screen.findAllByText(/^[a-z]+-[a-z]+-\d{2}$/))[0]).toBeInTheDocument();
    expect(screen.queryByText(/email address|password|sign up/i)).toBeNull();
  });
});
