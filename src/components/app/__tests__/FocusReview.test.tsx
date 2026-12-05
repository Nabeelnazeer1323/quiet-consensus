import { act, fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { questionService } from "@/services/questionService";
import { voteService } from "@/services/voteService";
import { clearAllAppData } from "@/platform/storage";
import { getActiveAccount } from "@/services/identityService";
import { renderApp } from "@/test/renderApp";

beforeEach(() => clearAllAppData());

/** Create the device profile, then pre-answer every question except `leave`. */
async function answerAllExcept(leave: number) {
  const r = renderApp();
  await screen.findByTestId("focus-feed");
  const pid = getActiveAccount()!.profile.id;
  r.unmount();
  const qs = await questionService.listQuestions();
  for (const q of qs.slice(0, qs.length - leave)) await voteService.castVote(pid, q.id, q.options[0]!.id);
  return qs;
}

describe("Focus review mode", () => {
  it("opens on the completion card with the whole batch revealed below and no second end card", async () => {
    const qs = await answerAllExcept(0);
    renderApp();
    const feed = await screen.findByTestId("focus-feed");
    expect(feed.firstElementChild).toHaveAttribute("data-testid", "focus-review-hero");
    expect(within(feed).getByText(`You've answered all ${qs.length} questions.`)).toBeInTheDocument();
    const cards = within(feed).getAllByRole("article");
    expect(cards).toHaveLength(qs.length);
    expect(cards[0]).toHaveAttribute("data-testid", `card-${qs[0]!.id}`);
    expect(cards.every((c) => c.getAttribute("data-state") === "revealed")).toBe(true);
    expect(feed.lastElementChild).toHaveAttribute("data-testid", "focus-review-end");
    expect(screen.queryByTestId("end-of-deck")).toBeNull();
    expect(screen.queryByTestId("focus-intro")).toBeNull();
    expect(screen.queryByText("Wrong tap? Change")).toBeNull();
    expect(screen.queryByTestId("cue-next-question")).toBeNull();
  });

  it("reviewed answers stay locked: tapping an option changes nothing", async () => {
    const qs = await answerAllExcept(0);
    renderApp();
    const card = await screen.findByTestId(`card-${qs[1]!.id}`);
    const buttons = within(card).getAllByRole("button").filter((b) => b.hasAttribute("disabled"));
    expect(buttons.length).toBeGreaterThan(0);
    const pid = getActiveAccount()!.profile.id;
    await act(async () => fireEvent.click(buttons[buttons.length - 1]!));
    expect((await voteService.listVotes(pid))[qs[1]!.id]?.optionId).toBe(qs[1]!.options[0]!.id);
  });

  it("partial progress stays active: unanswered cards only, ending with the batch card", async () => {
    const qs = await answerAllExcept(2);
    renderApp();
    const feed = await screen.findByTestId("focus-feed");
    expect(within(feed).getAllByRole("article")).toHaveLength(2);
    expect(screen.queryByTestId("focus-review-hero")).toBeNull();
    const end = screen.getByTestId("end-of-deck");
    expect(within(end).queryByRole("button", { name: "Review all answers" })).toBeNull();
    expect(qs.length).toBeGreaterThan(2);
  });

  it("finishing the last question offers Review all answers, which switches to review mode", async () => {
    const qs = await answerAllExcept(1);
    renderApp();
    const last = qs[qs.length - 1]!;
    const card = await screen.findByTestId(`card-${last.id}`);
    await act(async () => fireEvent.click(within(card).getAllByRole("button")[0]!));
    const skip = screen.queryByRole("button", { name: "Skip" });
    if (skip) await act(async () => fireEvent.click(skip));
    const end = screen.getByTestId("end-of-deck");
    await act(async () => fireEvent.click(await within(end).findByRole("button", { name: "Review all answers" })));
    const feed = screen.getByTestId("focus-feed");
    expect(feed.firstElementChild).toHaveAttribute("data-testid", "focus-review-hero");
    expect(within(feed).getAllByRole("article")).toHaveLength(qs.length);
    expect(screen.queryByText("Wrong tap? Change")).toBeNull();
  });
});
