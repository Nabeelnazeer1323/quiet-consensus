import { act, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearAllAppData } from "@/platform/storage";
import { getActiveAccount } from "@/services/identityService";
import { voteService } from "@/services/voteService";
import { renderApp } from "@/test/renderApp";

beforeEach(() => clearAllAppData());
afterEach(() => vi.useRealTimers());

async function voteYes() {
  renderApp();
  const card = await screen.findByTestId("card-q-cashier-twenty");
  await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Point it out" })));
  return card;
}

describe("Wrong tap? Change", () => {
  it("changes the vote once without adding an answer", async () => {
    const card = await voteYes();
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Wrong tap? Change" })));
    expect(within(card).getByRole("button", { name: "Point it out (current pick)" })).toBeEnabled();
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Say nothing and leave" })));
    expect(within(card).getByRole("status")).toHaveTextContent("You're with 42% of people.");
    expect(within(card).queryByRole("button", { name: "Wrong tap? Change" })).toBeNull();
    const votes = await voteService.listVotes(getActiveAccount()!.profile.id);
    expect(Object.keys(votes)).toEqual(["q-cashier-twenty"]);
    expect(votes["q-cashier-twenty"]?.optionId).toBe("say-nothing-and-leave");
  });

  it("Cancel returns to the reveal and keeps the change available", async () => {
    const card = await voteYes();
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Wrong tap? Change" })));
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Cancel" })));
    expect(within(card).getByLabelText("Point it out: 58% (your vote)")).toBeDisabled();
    expect(within(card).getByRole("button", { name: "Wrong tap? Change" })).toBeInTheDocument();
  });

  it("opening perspectives locks the vote", async () => {
    const card = await voteYes();
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: /perspectives/i })));
    expect(within(card).queryByRole("button", { name: "Wrong tap? Change" })).toBeNull();
  });

  it("disappears after 7 seconds", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const card = await voteYes();
    expect(within(card).getByRole("button", { name: "Wrong tap? Change" })).toBeInTheDocument();
    await act(async () => vi.advanceTimersByTime(7001));
    expect(within(card).queryByRole("button", { name: "Wrong tap? Change" })).toBeNull();
  });
});
