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
    const card = await screen.findByTestId("card-q-imposter");
    expect(card.dataset["state"]).toBe("blind");
    expect(card.textContent).not.toMatch(/%|votes|perspectives/i);
  });

  it("voting reveals result, keeps the choice, and ignores a double tap", async () => {
    renderApp();
    const card = await screen.findByTestId("card-q-imposter");
    const yes = within(card).getByRole("button", { name: "Yes" });
    await act(async () => {
      fireEvent.click(yes);
      fireEvent.click(yes);
    });
    expect(card.dataset["state"]).toBe("revealed");
    expect(within(card).getByRole("status")).toHaveTextContent("You're with the 71% majority.");
    expect(within(card).getByLabelText("Yes: 71% (your vote)")).toBeDisabled();
    expect(within(card).getByLabelText("No: 29%")).toBeDisabled();
    const pid = getActiveAccount()!.profile.id;
    expect(Object.keys(await voteService.listVotes(pid))).toEqual(["q-imposter"]);
  });

  it("after reload, answered questions leave the Focus deck but the vote is kept", async () => {
    const first = renderApp();
    const card = await screen.findByTestId("card-q-imposter");
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "No" })));
    first.unmount();
    renderApp();
    await screen.findByTestId("card-q-safety-net");
    expect(screen.queryByTestId("card-q-imposter")).toBeNull();
    const pid = getActiveAccount()!.profile.id;
    expect((await voteService.listVotes(pid))["q-imposter"]?.optionId).toBe("b");
  });
});
