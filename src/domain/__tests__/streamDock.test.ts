import { describe, expect, it } from "vitest";
import { nextStreamDockState, type StreamDockState } from "../streamDock";

const visible: StreamDockState = { position: 100, travel: 0, hidden: false };
const hidden: StreamDockState = { position: 200, travel: 0, hidden: true };

describe("Stream dock scroll behavior", () => {
  it("hides after 16px downward travel, not tiny movements", () => {
    const first = nextStreamDockState(visible, 110, 1000);
    expect(first.hidden).toBe(false);
    expect(nextStreamDockState(first, 115, 1000).hidden).toBe(false);
    expect(nextStreamDockState(first, 116, 1000).hidden).toBe(true);
  });

  it("returns after 8px upward travel", () => {
    const first = nextStreamDockState(hidden, 195, 1000);
    expect(first.hidden).toBe(true);
    expect(nextStreamDockState(first, 192, 1000).hidden).toBe(false);
  });

  it("resets accumulated travel when direction reverses", () => {
    const down = nextStreamDockState(visible, 110, 1000);
    const up = nextStreamDockState(down, 107, 1000);
    expect(nextStreamDockState(up, 113, 1000).hidden).toBe(false);
    expect(nextStreamDockState(up, 123, 1000).hidden).toBe(true);
  });

  it("stays visible at the top, bottom and in short feeds", () => {
    expect(nextStreamDockState(hidden, 19, 1000).hidden).toBe(false);
    expect(nextStreamDockState(hidden, 996, 1000).hidden).toBe(false);
    expect(nextStreamDockState(hidden, 0, 0).hidden).toBe(false);
  });

  it("clamps elastic overscroll so bouncing cannot hide the dock", () => {
    const top = nextStreamDockState(hidden, -30, 1000);
    expect(top).toEqual({ position: 0, travel: 0, hidden: false });
    const bottom = nextStreamDockState(hidden, 1040, 1000);
    expect(bottom).toEqual({ position: 1000, travel: 0, hidden: false });
    expect(nextStreamDockState(bottom, 1000, 1000).hidden).toBe(false);
  });
});