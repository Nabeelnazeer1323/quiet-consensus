import { useEffect, useRef, useState, type ReactNode } from "react";
import { axisLock, isNearEdge, settleTab, SWIPE_IGNORE_SELECTOR, type Axis } from "@/domain/tabSwipe";
import { cn } from "@/lib/utils";

const OPEN_OVERLAY = '[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"]';

/** Horizontal 3-pane track; every pane stays mounted so scroll and card position survive. */
export function TabPager({
  index,
  onIndexChange,
  onProgress,
  locked,
  panes,
}: {
  index: number;
  onIndexChange: (i: number) => void;
  onProgress?: (p: number, dragging: boolean) => void;
  locked: boolean;
  panes: { id: string; node: ReactNode }[];
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const live = useRef({ index, locked, count: panes.length, onIndexChange });
  live.current = { index, locked, count: panes.length, onIndexChange };

  const width = () => rootRef.current?.clientWidth || window.innerWidth;

  useEffect(() => {
    onProgress?.(index - (drag ?? 0) / width(), drag !== null);
  }, [index, drag, onProgress]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let start: { x: number; y: number; t: number } | null = null;
    let axis: Axis = "undecided";
    let dx = 0;

    const onStart = (e: TouchEvent) => {
      start = null;
      axis = "undecided";
      dx = 0;
      const t = e.touches.length === 1 ? e.touches[0] : undefined;
      if (!t || live.current.locked || document.querySelector(OPEN_OVERLAY)) return;
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest(SWIPE_IGNORE_SELECTOR)) return;
      const left = root.getBoundingClientRect().left;
      if (isNearEdge(t.clientX - left, width())) return;
      start = { x: t.clientX, y: t.clientY, t: Date.now() };
    };
    const onMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!start || !t || axis === "vertical") return;
      dx = t.clientX - start.x;
      if (axis === "undecided") axis = axisLock(dx, t.clientY - start.y);
      if (axis !== "horizontal") return;
      if (e.cancelable) e.preventDefault();
      const { index: i, count } = live.current;
      const atEnd = (i === 0 && dx > 0) || (i === count - 1 && dx < 0);
      setDrag(atEnd ? dx / 3 : dx);
    };
    const onEnd = (e: TouchEvent) => {
      const t = e.changedTouches[0];
      if (start && t && axis !== "vertical") {
        dx = t.clientX - start.x;
        if (axis === "undecided") axis = axisLock(dx, t.clientY - start.y);
        if (axis === "horizontal") {
          const { index: i, count, onIndexChange: change } = live.current;
          const velocity = dx / Math.max(1, Date.now() - start.t);
          const next = settleTab(i, dx, width(), velocity, count);
          if (next !== i) change(next);
        }
      }
      start = null;
      setDrag(null);
    };
    root.addEventListener("touchstart", onStart, { passive: true });
    root.addEventListener("touchmove", onMove, { passive: false });
    root.addEventListener("touchend", onEnd);
    root.addEventListener("touchcancel", onEnd);
    return () => {
      root.removeEventListener("touchstart", onStart);
      root.removeEventListener("touchmove", onMove);
      root.removeEventListener("touchend", onEnd);
      root.removeEventListener("touchcancel", onEnd);
    };
  }, []);

  return (
    <div ref={rootRef} className="h-full overflow-clip" data-testid="tab-pager">
      <div
        className={cn("flex h-full", drag === null && "transition-transform duration-300 ease-out motion-reduce:transition-none")}
        style={{ transform: `translateX(calc(${-index * 100}% + ${drag ?? 0}px))` }}
      >
        {panes.map((p, i) => (
          <div key={p.id} className="h-full w-full shrink-0" inert={i !== index} data-pane={p.id}>
            {p.node}
          </div>
        ))}
      </div>
    </div>
  );
}
