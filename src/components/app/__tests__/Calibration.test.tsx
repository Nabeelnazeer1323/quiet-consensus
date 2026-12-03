import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { clearAllAppData } from "@/platform/storage";
import { calibrationService } from "@/services/calibrationService";
import { identityService } from "@/services/identityService";
import { renderApp } from "@/test/renderApp";
import { voteService } from "@/services/voteService";

let pid = "";
beforeEach(async () => {
  clearAllAppData();
  pid = (await identityService.getOrCreateSession()).profile.id;
});

async function vote(cardId: string, label: string) {
  const card = await screen.findByTestId(cardId);
  await act(async () => fireEvent.click(within(card).getByRole("button", { name: label })));
  return card;
}

describe("calibration in Focus", () => {
  it("an eligible card with cooldown met holds the reveal for a guess, then shows the perception gap", async () => {
    await calibrationService.save(pid, { cardsSinceLastCalibration: 6, results: {} });
    renderApp();
    const card = await vote("card-q-felt-unqualified", "Yes");
    expect(card.dataset["state"]).toBe("calibrating");
    expect(within(card).queryByText(/73%/)).toBeNull();
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Rare (<25%)" })));
    expect(card.dataset["state"]).toBe("revealed");
    expect(within(card).getByTestId("perception-gap")).toHaveTextContent(
      "You guessed Rare (<25%) — actually 73% feel the exact same way.",
    );
    // next eligible card is within cooldown → instant reveal
    const next = await vote("card-q-cried-work-stress", "No");
    expect(next.dataset["state"]).toBe("revealed");
    expect((await calibrationService.load(pid)).cardsSinceLastCalibration).toBe(1);
  });

  it("Skip completes the card without a perception gap", async () => {
    await calibrationService.save(pid, { cardsSinceLastCalibration: 6, results: {} });
    renderApp();
    const card = await vote("card-q-felt-unqualified", "No");
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Skip" })));
    expect(card.dataset["state"]).toBe("revealed");
    expect(within(card).queryByTestId("perception-gap")).toBeNull();
    expect((await calibrationService.load(pid)).results["q-felt-unqualified"]?.guess).toBeNull();
  });

  it("cooldown not met → no calibration on an eligible card", async () => {
    await calibrationService.save(pid, { cardsSinceLastCalibration: 5, results: {} });
    renderApp();
    const card = await vote("card-q-felt-unqualified", "Yes");
    expect(card.dataset["state"]).toBe("revealed");
  });
});

describe("stealth profile cards", () => {
  it("answering a profile card writes the value to the profile and later votes snapshot it", async () => {
    renderApp();
    await vote("card-q-age-bracket", "25–31");
    await waitFor(async () => expect((await identityService.getOrCreateSession()).profile.demographics).toEqual({ age_bracket: 2 }));
    await vote("card-q-cashier-twenty", "Point it out");
    const votes = await voteService.listVotes(pid);
    expect(votes["q-age-bracket"]?.demographicSnapshot).toEqual({});
    expect(votes["q-cashier-twenty"]?.demographicSnapshot).toEqual({ age_bracket: 2 });
    expect(votes["q-cashier-twenty"]).toMatchObject({ userId: pid, calibrationGuess: null, isShadow: false });
    expect(typeof votes["q-cashier-twenty"]?.dwellMs).toBe("number");
  });
});
