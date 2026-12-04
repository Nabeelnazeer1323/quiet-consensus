import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearAllAppData } from "@/platform/storage";
import { journeyService } from "@/services/journeyService";
import { renderApp } from "@/test/renderApp";

beforeEach(() => {
  clearAllAppData();
  vi.useFakeTimers({ shouldAdvanceTime: true });
});
afterEach(() => vi.useRealTimers());

const tick = (ms: number) => act(async () => vi.advanceTimersByTime(ms));

describe("journey cues", () => {
  it("next-question cue appears after the first vote, hides with Perspectives, returns, and retires on tap", async () => {
    renderApp();
    const card = await screen.findByTestId("card-q-cashier-twenty");
    // First visit: Card #0 sits above Question #1, so the cue is a slower fallback (3.5s).
    expect(screen.getByTestId("focus-intro")).toBeInTheDocument();
    expect(screen.queryByTestId("cue-next-question")).toBeNull();
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Point it out" })));
    await tick(900);
    expect(screen.queryByTestId("cue-next-question")).toBeNull();
    await tick(2700);
    expect(screen.getByTestId("cue-next-question")).toHaveTextContent(/next question/);

    await act(async () => fireEvent.click(within(card).getByRole("button", { name: /perspectives/i })));
    await waitFor(() => expect(screen.queryByTestId("cue-next-question")).toBeNull());
    await act(async () => fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await tick(450);
    expect(screen.getByTestId("cue-next-question")).toBeInTheDocument();

    await act(async () => fireEvent.click(within(screen.getByTestId("cue-next-question")).getAllByRole("button")[0]!));
    expect(journeyService.load().hasAdvancedFocusCard).toBe(true);
    await waitFor(() => expect(screen.queryByTestId("cue-next-question")).toBeNull());
  });

  it("later cues show one at a time and retire on use", async () => {
    journeyService.markDone("hasAdvancedFocusCard");
    renderApp();
    const vote = async (id: string) => {
      const c = await screen.findByTestId(id);
      await act(async () => fireEvent.click(within(c).getAllByRole("button")[0]!));
      const skip = within(c).queryByRole("button", { name: "Skip" });
      if (skip) await act(async () => fireEvent.click(skip));
      await tick(900);
    };
    await screen.findByTestId("card-q-cashier-twenty");
    const ids = Array.from(document.querySelectorAll<HTMLElement>('[data-testid^="card-"]')).map((e) => e.dataset["testid"]!);
    await vote(ids[0]!);
    expect(screen.queryByTestId("cue-perspectives")).toBeNull();
    await vote(ids[1]!);
    expect(screen.getByTestId("cue-perspectives")).toBeInTheDocument();
    await vote(ids[2]!);
    await vote(ids[3]!);
    expect(screen.queryByTestId("cue-perspectives")).toBeNull();
    expect(screen.getByTestId("cue-tabs")).toBeInTheDocument();
    expect(screen.queryByTestId("cue-mirror")).toBeNull();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Dismiss tip" })));
    for (let i = 4; i < 9; i++) await vote(ids[i]!);
    expect(screen.queryByTestId("cue-mirror")).toBeNull(); // mirror opens at 10 answers
    await vote(ids[9]!);
    await waitFor(() => expect(screen.queryByTestId("cue-tabs")).toBeNull());
    expect(screen.getByTestId("cue-mirror")).toBeInTheDocument();
    expect(screen.getByTestId("mirror-pulse")).toBeInTheDocument();
    await act(async () => fireEvent.click(within(screen.getByTestId("cue-mirror")).getByRole("button")));
    expect(journeyService.load().hasVisitedYouAfterUnlock).toBe(true);
    expect(journeyService.load().hasSwitchedTab).toBe(true);
  }, 20000); // walks many cards through a 50-question feed
});
