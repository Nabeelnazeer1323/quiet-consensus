import { act, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { clearAllAppData } from "@/platform/storage";
import { renderApp } from "@/test/renderApp";

beforeEach(() => clearAllAppData());

describe("offline notice", () => {
  it("does not promise offline support during the cleanup release", async () => {
    renderApp();
    await screen.findByTestId("focus-feed");
    act(() => void window.dispatchEvent(new Event("offline")));
    expect(screen.queryByText(/You're offline/)).toBeNull();
    act(() => void window.dispatchEvent(new Event("online")));
    expect(screen.queryByText(/You're offline/)).toBeNull();
  });
});
