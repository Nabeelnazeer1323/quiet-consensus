import { act, fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { clearAllAppData } from "@/platform/storage";
import { getActiveAccount } from "@/services/identityService";
import { voteService } from "@/services/voteService";
import { renderApp } from "@/test/renderApp";

beforeEach(() => clearAllAppData());

describe("Focus feed", () => {
  it("unanswered cards show no counts or percentages", async () => {
    renderApp();
    const card = await screen.findByTestId("card-q-cashier-twenty");
    expect(card.dataset["state"]).toBe("blind");
    expect(card.textContent).not.toMatch(/%|votes|perspectives/i);
  });

  it("voting reveals result, keeps the choice, and ignores a double tap", async () => {
    renderApp();
    const card = await screen.findByTestId("card-q-cashier-twenty");
    const yes = within(card).getByRole("button", { name: "Point it out" });
    await act(async () => {
      fireEvent.click(yes);
      fireEvent.click(yes);
    });
    expect(card.dataset["state"]).toBe("revealed");
    expect(within(card).getByRole("status")).toHaveTextContent("You're with the 58% majority.");
    expect(within(card).getByLabelText("Point it out: 58% (your vote)")).toBeDisabled();
    expect(within(card).getByLabelText("Say nothing and leave: 42%")).toBeDisabled();
    const pid = getActiveAccount()!.profile.id;
    expect(Object.keys(await voteService.listVotes(pid))).toEqual(["q-cashier-twenty"]);
  });

  it("after reload, answered questions leave the Focus deck but the vote is kept", async () => {
    const first = renderApp();
    const card = await screen.findByTestId("card-q-cashier-twenty");
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Say nothing and leave" })));
    first.unmount();
    renderApp();
    await screen.findByTestId("card-q-felt-unqualified");
    expect(screen.queryByTestId("card-q-cashier-twenty")).toBeNull();
    const pid = getActiveAccount()!.profile.id;
    expect((await voteService.listVotes(pid))["q-cashier-twenty"]?.optionId).toBe("say-nothing-and-leave");
  });
});
