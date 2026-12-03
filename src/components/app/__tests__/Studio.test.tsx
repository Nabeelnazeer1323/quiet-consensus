import { act, fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { questionService } from "@/services/questionService";
import { clearAllAppData } from "@/platform/storage";
import { getActiveAccount } from "@/services/identityService";
import { submissionService } from "@/services/submissionService";
import { renderApp } from "@/test/renderApp";

beforeEach(() => clearAllAppData());

describe("End of batch + Question Studio", () => {
  it("submits a question locally without adding it to the curated feed", async () => {
    renderApp();
    const end = await screen.findByTestId("end-of-deck");
    fireEvent.click(within(end).getByRole("button", { name: "Suggest a question for Batch #2" }));
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Submit for Batch #2" }));
    expect(within(dialog).getByRole("alert")).toHaveTextContent("Pick a template.");
    fireEvent.click(within(dialog).getByRole("button", { name: "Have you ever..." }));
    fireEvent.change(within(dialog).getByLabelText("Question"), { target: { value: "Have you ever cried in a work meeting?" } });
    await act(async () => fireEvent.click(within(dialog).getByRole("button", { name: "Submit for Batch #2" })));
    expect(within(dialog).getByTestId("submitted-list")).toHaveTextContent("cried in a work meeting");
    const pid = getActiveAccount()!.profile.id;
    expect(await submissionService.list(pid)).toHaveLength(1);
    expect((await questionService.listQuestions()).some((q) => q.prompt.includes("cried in a work meeting"))).toBe(false);
  });

  it("Browse Trending switches to Stream with the Trending filter", async () => {
    renderApp();
    const end = await screen.findByTestId("end-of-deck");
    fireEvent.click(within(end).getByRole("button", { name: "Browse Trending in Stream View" }));
    expect(await screen.findByTestId("view-stream")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Trending" })).toHaveAttribute("aria-pressed", "true");
  });
});
