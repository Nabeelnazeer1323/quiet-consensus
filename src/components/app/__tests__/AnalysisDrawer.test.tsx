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
    const drawer = await voteAndOpen("card-q-cashier-twenty", "Point it out");
    await within(drawer).findAllByTestId("comment");
    expect(within(drawer).getAllByTestId("comment")).toHaveLength(2);
    fireEvent.click(within(drawer).getByRole("button", { name: "Voted: Say nothing and leave" }));
    const no = within(drawer).getAllByTestId("comment");
    expect(no).toHaveLength(1);
    no.forEach((c) => expect(c).toHaveTextContent("Voted: Say nothing and leave"));
  });

  it("posting a perspective tags it with my vote and persists after reload", async () => {
    const r = renderApp();
    const drawer = await voteAndOpen("card-q-cashier-twenty", "Say nothing and leave");
    fireEvent.change(within(drawer).getByLabelText("Add your perspective"), { target: { value: "Honestly never felt it." } });
    await act(async () => fireEvent.click(within(drawer).getByRole("button", { name: "Post" })));
    const first = (await within(drawer).findAllByTestId("comment"))[0]!;
    expect(first).toHaveTextContent("Honestly never felt it.");
    expect(first).toHaveTextContent("Voted: Say nothing and leave");
    r.unmount();
    renderApp();
    fireEvent.click(await screen.findByRole("tab", { name: "Stream" }));
    const card = await screen.findByTestId("stream-q-cashier-twenty");
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Open perspectives" })));
    const d2 = await screen.findByTestId("analysis-drawer");
    expect((await within(d2).findAllByTestId("comment"))[0]).toHaveTextContent("Honestly never felt it.");
  });

  it("resonance toggles by one", async () => {
    renderApp();
    const drawer = await voteAndOpen("card-q-cashier-twenty", "Point it out");
    const btn = (await within(drawer).findAllByRole("button", { name: /^Resonates, 207$/ }))[0]!;
    await act(async () => fireEvent.click(btn));
    expect(await within(drawer).findByRole("button", { name: "Resonates, 208" })).toHaveAttribute("aria-pressed", "true");
  });

  it("X-Ray masks the under-10 slice and shows no percentage for it", async () => {
    renderApp();
    fireEvent.click(await screen.findByRole("tab", { name: "Stream" }));
    const card = await screen.findByTestId("stream-q-phones-private"); // seeded 56+ slice has 3 votes
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Yes" })));
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Open perspectives" })));
    const drawer = await screen.findByTestId("analysis-drawer");
    fireEvent.click(within(drawer).getByRole("tab", { name: "X-Ray" }));
    fireEvent.click(within(drawer).getByRole("button", { name: "Age" }));
    const locked = within(drawer).getByTestId("xray-locked");
    expect(locked).toHaveTextContent("56+");
    expect(locked).toHaveTextContent("Gathering 7 more votes in this group to protect anonymity");
    expect(locked.textContent).not.toMatch(/\d+%/);
  });
});
