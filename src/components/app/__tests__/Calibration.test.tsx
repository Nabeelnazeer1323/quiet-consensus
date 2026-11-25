import { act, fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { clearAllAppData } from "@/platform/storage";
import { calibrationService } from "@/services/calibrationService";
import { identityService } from "@/services/identityService";
import { renderApp } from "@/test/renderApp";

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
    const card = await vote("card-q-imposter", "Yes");
    expect(card.dataset["state"]).toBe("calibrating");
    expect(within(card).queryByText(/71%/)).toBeNull();
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Rare (<25%)" })));
    expect(card.dataset["state"]).toBe("revealed");
    expect(within(card).getByTestId("perception-gap")).toHaveTextContent(
      "You guessed Rare (<25%) — actually 71% feel the exact same way.",
    );
    // next eligible card is within cooldown → instant reveal
    const next = await vote("card-q-safety-net", "No");
    expect(next.dataset["state"]).toBe("revealed");
    expect((await calibrationService.load(pid)).cardsSinceLastCalibration).toBe(1);
  });

  it("Skip completes the card without a perception gap", async () => {
    await calibrationService.save(pid, { cardsSinceLastCalibration: 6, results: {} });
    renderApp();
    const card = await vote("card-q-imposter", "No");
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Skip" })));
    expect(card.dataset["state"]).toBe("revealed");
    expect(within(card).queryByTestId("perception-gap")).toBeNull();
    expect((await calibrationService.load(pid)).results["q-imposter"]?.guess).toBeNull();
  });

  it("cooldown not met → no calibration on an eligible card", async () => {
    await calibrationService.save(pid, { cardsSinceLastCalibration: 5, results: {} });
    renderApp();
    const card = await vote("card-q-imposter", "Yes");
    expect(card.dataset["state"]).toBe("revealed");
  });
});

describe("baseline prompt", () => {
  it("saves age + field and shows cohort feedback", async () => {
    renderApp();
    const card = await screen.findByTestId("baseline-prompt");
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "25–31" })));
    expect(within(card).getByRole("status")).toHaveTextContent("You're joining 42% of early members in the 25–31 cohort.");
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Tech" })));
    const s = await identityService.getOrCreateSession();
    expect(s.profile.demographics).toEqual({ ageBracket: "25–31", field: "Tech" });
    expect(await calibrationService.getBaselinePromptStatus(pid)).toBe("done");
  });

  it("skip is remembered and the prompt does not return after reload", async () => {
    const r = renderApp();
    const card = await screen.findByTestId("baseline-prompt");
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Skip for now" })));
    expect(await calibrationService.getBaselinePromptStatus(pid)).toBe("skipped");
    r.unmount();
    renderApp();
    await screen.findByTestId("card-q-imposter");
    expect(screen.queryByTestId("baseline-prompt")).toBeNull();
  });
});
