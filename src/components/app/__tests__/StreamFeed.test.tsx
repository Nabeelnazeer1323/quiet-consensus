import { act, fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { MOCK_QUESTIONS } from "@/data/mockQuestions";
import { applyStreamFilter } from "@/domain/streamFilters";
import { compactCount } from "@/domain/format";
import { clearAllAppData } from "@/platform/storage";
import { renderApp } from "@/test/renderApp";

beforeEach(() => clearAllAppData());

async function openStream() {
  renderApp();
  fireEvent.click(await screen.findByRole("tab", { name: "Stream" }));
  return screen.findByTestId("stream-feed");
}

function swipe(feed: HTMLElement, fromX: number, toX: number, verticalTravel = 0) {
  fireEvent.touchStart(feed, { touches: [{ clientX: fromX, clientY: 300 }] });
  fireEvent.touchEnd(feed, { changedTouches: [{ clientX: toX, clientY: 300 + verticalTravel }] });
}

function expectSelectedFilter(label: string) {
  expect(screen.getByRole("button", { name: label })).toHaveAttribute("aria-pressed", "true");
}

describe("Stream view", () => {
  it("unanswered cards are blind: no tallies, comment counts or plot twist", async () => {
    const feed = await openStream();
    for (const card of within(feed).getAllByRole("article")) {
      expect(card.dataset["state"]).toBe("blind");
      const prompt = card.querySelector("h3")?.textContent ?? "";
      expect((card.textContent ?? "").replace(prompt, "")).not.toMatch(/%|votes|perspectives|plot twist/i);
    }
  });

  it("voting inline reveals bars, metadata and plot twist", async () => {
    await openStream();
    const card = screen.getByTestId("stream-q-imposter");
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Yes" })));
    expect(card.dataset["state"]).toBe("revealed");
    expect(card).toHaveTextContent("1.4k perspectives • 12.5k votes");
    expect(within(card).getByLabelText("Yes: 71% (your vote)")).toBeInTheDocument();
  });

  it("a vote in Stream shows in Focus and vice versa", async () => {
    renderApp();
    const focusCard = await screen.findByTestId("card-q-safety-net");
    await act(async () => fireEvent.click(within(focusCard).getByRole("button", { name: "No" })));
    fireEvent.click(screen.getByRole("tab", { name: "Stream" }));
    expect(screen.getByTestId("stream-q-safety-net").dataset["state"]).toBe("revealed");
    await act(async () =>
      fireEvent.click(within(screen.getByTestId("stream-q-imposter")).getByRole("button", { name: "Yes" })),
    );
    fireEvent.click(screen.getByRole("tab", { name: "Focus" }));
    expect(screen.getByTestId("card-q-imposter").dataset["state"]).toBe("revealed");
  });

  it("Answered and topic filters narrow the list", async () => {
    await openStream();
    fireEvent.click(screen.getByRole("button", { name: "Answered" }));
    expect(within(screen.getByTestId("stream-feed")).queryAllByRole("article")).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "#Money" }));
    const money = MOCK_QUESTIONS.filter((q) => q.topic === "Money").length;
    expect(within(screen.getByTestId("stream-feed")).getAllByRole("article")).toHaveLength(money);
  });
});

describe("Stream swipe navigation", () => {
  it("swipes left to the next heading and right to the previous one", async () => {
    const feed = await openStream();
    expectSelectedFilter("All");
    swipe(feed, 240, 120);
    expectSelectedFilter("Trending");
    swipe(feed, 120, 240);
    expectSelectedFilter("All");
    swipe(feed, 240, 120);
    swipe(feed, 240, 120);
    expectSelectedFilter("Answered");
  });

  it("ignores vertical scrolling and short horizontal gestures", async () => {
    const feed = await openStream();
    swipe(feed, 240, 120, 100);
    expectSelectedFilter("All");
    swipe(feed, 240, 200);
    expectSelectedFilter("All");
  });

  it("stops at the first and last headings instead of wrapping", async () => {
    const feed = await openStream();
    swipe(feed, 120, 240);
    expectSelectedFilter("All");
    fireEvent.click(screen.getByRole("button", { name: "#Life" }));
    swipe(feed, 240, 120);
    expectSelectedFilter("#Life");
  });
});

describe("stream filter + format helpers", () => {
  it("trending returns only trending questions; answered uses the vote set", () => {
    const t = applyStreamFilter(MOCK_QUESTIONS, "trending", new Set());
    expect(t.length).toBeGreaterThan(0);
    expect(t.every((q) => q.trending)).toBe(true);
    expect(applyStreamFilter(MOCK_QUESTIONS, "answered", new Set(["q-imposter"])).map((q) => q.id)).toEqual(["q-imposter"]);
  });
  it("compacts counts", () => {
    expect(compactCount(980)).toBe("980");
    expect(compactCount(1420)).toBe("1.4k");
    expect(compactCount(12480)).toBe("12.5k");
  });
});
