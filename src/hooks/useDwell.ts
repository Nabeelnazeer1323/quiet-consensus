import { useCallback, useEffect, useRef, type RefObject } from "react";
import { clock } from "@/platform/clock";

/** Milliseconds since the card became at least half visible (resets when it leaves). */
export function useDwell(ref: RefObject<Element | null>): () => number {
  const since = useRef<number | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      since.current = clock.now();
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e) return;
        if (e.intersectionRatio >= 0.5) since.current ??= clock.now();
        else since.current = null;
      },
      { threshold: [0, 0.5] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return useCallback(() => (since.current === null ? 0 : Math.max(0, clock.now() - since.current)), []);
}
