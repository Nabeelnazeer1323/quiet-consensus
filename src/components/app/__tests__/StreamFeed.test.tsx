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
    const card = screen.getByTestId("stream-q-cashier-twenty");
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Point it out" })));
    expect(card.dataset["state"]).toBe("revealed");
    expect(card).toHaveTextContent(/1\.7k perspectives • 15\.1k votes/);
    expect(within(card).getByLabelText("Point it out: 58% (your vote)")).toBeInTheDocument();
  });

  it("a vote in Stream shows in Focus and vice versa", async () => {
    renderApp();
    const focusCard = await screen.findByTestId("card-q-felt-unqualified");
    await act(async () => fireEvent.click(within(focusCard).getByRole("button", { name: "No" })));
    fireEvent.click(screen.getByRole("tab", { name: "Stream" }));
    expect(screen.getByTestId("stream-q-felt-unqualified").dataset["state"]).toBe("revealed");
    await act(async () =>
      fireEvent.click(within(screen.getByTestId("stream-q-cashier-twenty")).getByRole("button", { name: "Point it out" })),
    );
    fireEvent.click(screen.getByRole("tab", { name: "Focus" }));
    expect(screen.getByTestId("card-q-cashier-twenty").dataset["state"]).toBe("revealed");
  });

  it("Answered and topic filters narrow the list", async () => {
    await openStream();
    fireEvent.click(screen.getByRole("button", { name: "Answered" }));
    expect(within(screen.getByTestId("stream-feed")).queryAllByRole("article")).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "#Money" }));
    const money = MOCK_QUESTIONS.filter((q) => q.category === "money").length;
    expect(within(screen.getByTestId("stream-feed")).getAllByRole("article")).toHaveLength(money);
  });

  it("hides the dock on downward reading, restores it upwards and keeps filter taps working", async () => {
    await openStream();
    const scroller = screen.getByTestId("stream-scroll");
    Object.defineProperties(scroller, {
      clientHeight: { configurable: true, value: 600 },
      scrollHeight: { configurable: true, value: 2000 },
    });
    fireEvent.scroll(scroller, { target: { scrollTop: 100 } });
    expect(screen.queryByRole("toolbar", { name: "Filters" })).not.toBeInTheDocument();
    fireEvent.scroll(scroller, { target: { scrollTop: 95 } });
    expect(screen.queryByRole("toolbar", { name: "Filters" })).not.toBeInTheDocument();
    fireEvent.scroll(scroller, { target: { scrollTop: 92 } });
    expect(screen.getByRole("toolbar", { name: "Filters" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "#Money" }));
    expectSelectedFilter("#Money");
    expect(within(screen.getByTestId("stream-feed")).getAllByRole("article")).toHaveLength(
      MOCK_QUESTIONS.filter((q) => q.category === "money").length,
    );
  });

  it("restores the dock at the end and beginning of the feed", async () => {
    await openStream();
    const scroller = screen.getByTestId("stream-scroll");
    Object.defineProperties(scroller, {
      clientHeight: { configurable: true, value: 600 },
      scrollHeight: { configurable: true, value: 2000 },
    });
    fireEvent.scroll(scroller, { target: { scrollTop: 100 } });
    expect(screen.queryByRole("toolbar", { name: "Filters" })).not.toBeInTheDocument();
    fireEvent.scroll(scroller, { target: { scrollTop: 1400 } });
    expect(screen.getByRole("toolbar", { name: "Filters" })).toBeInTheDocument();
    fireEvent.scroll(scroller, { target: { scrollTop: 900 } });
    fireEvent.scroll(scroller, { target: { scrollTop: 950 } });
    expect(screen.queryByRole("toolbar", { name: "Filters" })).not.toBeInTheDocument();
    fireEvent.scroll(scroller, { target: { scrollTop: 0 } });
    expect(screen.getByRole("toolbar", { name: "Filters" })).toBeInTheDocument();
  });
});

describe("Tab swipe navigation", () => {
  function selectedTab() {
    return screen.getAllByRole("tab", { hidden: true }).find((t) => t.getAttribute("aria-selected") === "true")?.textContent;
  }
  function swipeOn(el: Element, fromX: number, toX: number, dy = 0) {
    const at = (x: number, y: number) => [{ clientX: x, clientY: y }];
    fireEvent.touchStart(el, { touches: at(fromX, 300), changedTouches: at(fromX, 300), targetTouches: at(fromX, 300) });
    const mid = at((fromX + toX) / 2, 300 + dy / 2);
    fireEvent.touchMove(el, { touches: mid, changedTouches: mid, targetTouches: mid });
    const end = at(toX, 300 + dy);
    fireEvent.touchMove(el, { touches: end, changedTouches: end, targetTouches: end });
    fireEvent.touchEnd(el, { changedTouches: [{ clientX: toX, clientY: 300 + dy }] });
  }

  it("swipes Focus → Stream → Mirror → Ask and back, stopping at the ends", async () => {
    renderApp();
    await screen.findByTestId("card-q-cashier-twenty");
    const pager = screen.getByTestId("tab-pager");
    swipeOn(pager, 700, 200);
    expect(selectedTab()).toBe("Stream");
    swipeOn(pager, 700, 200);
    expect(selectedTab()).toBe("Mirror");
    swipeOn(pager, 700, 200);
    expect(selectedTab()).toBe("Ask");
    swipeOn(pager, 700, 200);
    expect(selectedTab()).toBe("Ask");
    swipeOn(pager, 200, 700);
    swipeOn(pager, 200, 700);
    swipeOn(pager, 200, 700);
    expect(selectedTab()).toBe("Focus");
    swipeOn(pager, 200, 700);
    expect(selectedTab()).toBe("Focus");
  });

  it("ignores vertical scrolls, edge starts and swipes on the heading bar", async () => {
    renderApp();
    await screen.findByTestId("card-q-cashier-twenty");
    const pager = screen.getByTestId("tab-pager");
    swipeOn(pager, 600, 450, 300);
    expect(selectedTab()).toBe("Focus");
    swipeOn(pager, 1015, 400);
    expect(selectedTab()).toBe("Focus");
    fireEvent.click(screen.getByRole("tab", { name: "Stream" }));
    swipeOn(screen.getByRole("toolbar", { name: "Filters" }), 700, 200);
    expect(selectedTab()).toBe("Stream");
    expectSelectedFilter("All");
  });

  it("is locked while the settings sheet is open", async () => {
    renderApp();
    await screen.findByTestId("card-q-cashier-twenty");
    fireEvent.click(screen.getByLabelText("Open settings"));
    await screen.findByTestId("life-mirror");
    swipeOn(screen.getByTestId("tab-pager"), 700, 200);
    expect(selectedTab()).toBe("Focus");
  });

  it("keeps Focus state after a round trip to Mirror", async () => {
    renderApp();
    const card = await screen.findByTestId("card-q-cashier-twenty");
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Point it out" })));
    const pager = screen.getByTestId("tab-pager");
    swipeOn(pager, 700, 200);
    swipeOn(pager, 700, 200);
    swipeOn(pager, 200, 700);
    swipeOn(pager, 200, 700);
    expect(selectedTab()).toBe("Focus");
    expect(screen.getByTestId("card-q-cashier-twenty")).toBe(card);
    expect(card.dataset["state"]).toBe("revealed");
  });
});

describe("stream filter + format helpers", () => {
  it("trending returns only trending questions; answered uses the vote set", () => {
    const t = applyStreamFilter(MOCK_QUESTIONS, "trending", new Set());
    expect(t.length).toBeGreaterThan(0);
    expect(t.every((q) => q.trending)).toBe(true);
    expect(applyStreamFilter(MOCK_QUESTIONS, "answered", new Set(["q-cashier-twenty"])).map((q) => q.id)).toEqual(["q-cashier-twenty"]);
  });
  it("compacts counts", () => {
    expect(compactCount(980)).toBe("980");
    expect(compactCount(1420)).toBe("1.4k");
    expect(compactCount(12480)).toBe("12.5k");
  });
});
