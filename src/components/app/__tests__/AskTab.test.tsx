import { fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { clearAllAppData } from "@/platform/storage";
import { journeyService } from "@/services/journeyService";
import { VIEW_ORDER } from "@/types/domain";
import { renderApp } from "@/test/renderApp";

beforeEach(() => {
  clearAllAppData();
  window.history.replaceState(null, "", "/");
});

describe("Ask tab", () => {
  it("is the 4th tab, after Mirror", () => {
    expect(VIEW_ORDER).toEqual(["focus", "stream", "mirror", "ask"]);
  });

  it("tapping Ask opens it, keeps the other panes mounted and counts as a tab switch", async () => {
    renderApp();
    const ask = await screen.findByRole("tab", { name: "Ask" });
    fireEvent.click(ask);
    expect(ask).toHaveAttribute("aria-selected", "true");
    expect(await screen.findByRole("heading", { name: "Ask a question" })).toBeInTheDocument();
    expect(screen.getByTestId("mirror-panel")).toBeInTheDocument();
    expect(journeyService.load().hasSwitchedTab).toBe(true);
    fireEvent.click(screen.getByRole("tab", { name: "Focus" }));
    expect(screen.getByRole("tab", { name: "Focus" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("heading", { name: "Ask a question" })).toBeInTheDocument();
  });
});
