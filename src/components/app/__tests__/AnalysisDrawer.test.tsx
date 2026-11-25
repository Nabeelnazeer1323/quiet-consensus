import { act, fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { clearAllAppData } from "@/platform/storage";
import { renderApp } from "@/test/renderApp";

beforeEach(() => clearAllAppData());

async function voteAndOpen(cardId: string, label: string) {
  const card = await screen.findByTestId(cardId);
  expect(within(card).queryByRole("button", { name: /Explore Perspectives/ })).toBeNull();
  await act(async () => fireEvent.click(within(card).getByRole("button", { name: label })));
  await act(async () => fireEvent.click(within(card).getByRole("button", { name: /Explore Perspectives/ })));
  return screen.findByTestId("analysis-drawer");
}

describe("Analysis drawer", () => {
  it("camp filters show only that camp's perspectives", async () => {
    renderApp();
    const drawer = await voteAndOpen("card-q-imposter", "Yes");
    await within(drawer).findAllByTestId("comment");
    expect(within(drawer).getAllByTestId("comment")).toHaveLength(5);
    fireEvent.click(within(drawer).getByRole("button", { name: "Voted: No" }));
    const no = within(drawer).getAllByTestId("comment");
    expect(no).toHaveLength(2);
    no.forEach((c) => expect(c).toHaveTextContent("Voted: No"));
  });

  it("posting a perspective tags it with my vote and persists after reload", async () => {
    const r = renderApp();
    const drawer = await voteAndOpen("card-q-imposter", "No");
    fireEvent.change(within(drawer).getByLabelText("Add your perspective"), { target: { value: "Honestly never felt it." } });
    await act(async () => fireEvent.click(within(drawer).getByRole("button", { name: "Post" })));
    const first = (await within(drawer).findAllByTestId("comment"))[0]!;
    expect(first).toHaveTextContent("Honestly never felt it.");
    expect(first).toHaveTextContent("Voted: No");
    r.unmount();
    renderApp();
    fireEvent.click(await screen.findByRole("tab", { name: "Stream" }));
    const card = await screen.findByTestId("stream-q-imposter");
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Open perspectives" })));
    const d2 = await screen.findByTestId("analysis-drawer");
    expect((await within(d2).findAllByTestId("comment"))[0]).toHaveTextContent("Honestly never felt it.");
  });

  it("resonance toggles by one", async () => {
    renderApp();
    const drawer = await voteAndOpen("card-q-imposter", "Yes");
    const btn = (await within(drawer).findAllByRole("button", { name: /^Resonates, 214$/ }))[0]!;
    await act(async () => fireEvent.click(btn));
    expect(await within(drawer).findByRole("button", { name: "Resonates, 215" })).toHaveAttribute("aria-pressed", "true");
  });

  it("X-Ray masks the under-10 slice and shows no percentage for it", async () => {
    renderApp();
    // q-behind-peers is the 4th question; answer the first three quickly via Stream
    fireEvent.click(await screen.findByRole("tab", { name: "Stream" }));
    const card = await screen.findByTestId("stream-q-behind-peers");
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Yes" })));
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Open perspectives" })));
    const drawer = await screen.findByTestId("analysis-drawer");
    fireEvent.click(within(drawer).getByRole("tab", { name: "X-Ray" }));
    fireEvent.click(within(drawer).getByRole("button", { name: "Industry" }));
    const locked = within(drawer).getByTestId("xray-locked");
    expect(locked).toHaveTextContent("Other");
    expect(locked).toHaveTextContent("Gathering 4 more votes in this group to protect anonymity");
    expect(locked.textContent).not.toMatch(/\d+%/);
  });
});
