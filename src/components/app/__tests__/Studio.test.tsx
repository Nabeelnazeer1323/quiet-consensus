import { act, fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { questionService } from "@/services/questionService";
import { clearAllAppData } from "@/platform/storage";
import { getActiveAccount } from "@/services/identityService";
import { submissionService } from "@/services/submissionService";
import { renderApp } from "@/test/renderApp";

beforeEach(() => clearAllAppData());

async function getActiveAccountAfterRender() {
  const r = renderApp();
  await screen.findByTestId("end-of-deck");
  const id = getActiveAccount()!.profile.id;
  r.unmount();
  return id;
}

describe("End of batch + Question Studio", () => {
  it("end-of-batch Ask opens the Ask tab", async () => {
    renderApp();
    const end = await screen.findByTestId("end-of-deck");
    fireEvent.click(within(end).getByRole("button", { name: "Ask a question" }));
    expect(await screen.findByTestId("view-ask")).toBeInTheDocument();
  });

  it("Create needs the creator's answer and saves question + answer together, outside the curated feed", async () => {
    renderApp();
    fireEvent.click(await screen.findByRole("tab", { name: "Ask" }));
    const ask = await screen.findByRole("region", { name: "Ask a question" });
    const create = within(ask).getByRole("button", { name: "Create" });
    fireEvent.click(within(ask).getByRole("button", { name: "Have you ever..." }));
    fireEvent.change(within(ask).getByLabelText("Question"), { target: { value: "Have you ever cried in a work meeting?" } });
    const pid = getActiveAccount()!.profile.id;
    await act(async () => fireEvent.click(create));
    expect(within(ask).getByRole("alert")).toHaveTextContent("Pick your own answer");
    expect(await submissionService.list(pid)).toHaveLength(0);

    const answers = within(ask).getByRole("group", { name: "Your answer" });
    fireEvent.click(within(answers).getAllByRole("button")[0]!);
    // editing the picked choice clears the pick
    fireEvent.change(within(ask).getByLabelText("Answer A"), { target: { value: "Yes, once" } });
    expect(within(answers).getAllByRole("button")[0]).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(within(answers).getAllByRole("button")[1]!);
    await act(async () => fireEvent.click(create));

    const saved = await submissionService.list(pid);
    expect(saved).toHaveLength(1);
    expect(saved[0]!.myAnswer).toBe(1);
    expect(within(ask).getByTestId("submitted-list")).toHaveTextContent("cried in a work meeting");
    expect((await questionService.listQuestions()).some((q) => q.prompt.includes("cried in a work meeting"))).toBe(false);
  });

  it("Your questions lists the newest first with the creator's answer marked, only for that profile, and leaves the feed alone", async () => {
    const pid = getActiveAccountAfterRender();
    await submissionService.createWithAnswer(await pid, { template: "Have you ever...", prompt: "Have you ever lied on a resume?", options: ["Yes", "No"], answerIndex: 0 });
    await submissionService.createWithAnswer(await pid, { template: "Have you ever...", prompt: "Have you ever skipped a wedding?", options: ["Yes", "No"], answerIndex: 1 });
    const feedBefore = (await questionService.listQuestions()).length;
    renderApp(); // same device/profile, fresh open
    fireEvent.click(await screen.findByRole("tab", { name: "Ask" }));
    const items = await screen.findAllByTestId("my-question");
    expect(items[0]).toHaveTextContent("skipped a wedding");
    expect(within(items[0]!).getByText("No").closest("[data-mine]")).not.toBeNull();
    expect(within(items[1]!).getByText("Yes").closest("[data-mine]")).not.toBeNull();
    expect((await questionService.listQuestions()).length).toBe(feedBefore);
    expect(await submissionService.list("someone-else")).toHaveLength(0);
  });

  it("Settings no longer offers the Batch #2 suggestion", async () => {
    renderApp();
    await screen.findByTestId("end-of-deck");
    expect(screen.queryByRole("button", { name: "Suggest a question for Batch #2" })).toBeNull();
  });

  it("Browse Trending switches to Stream with the Trending filter", async () => {
    renderApp();
    const end = await screen.findByTestId("end-of-deck");
    fireEvent.click(within(end).getByRole("button", { name: "Browse Trending in Stream View" }));
    expect(await screen.findByTestId("view-stream")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Trending" })).toHaveAttribute("aria-pressed", "true");
  });
});
