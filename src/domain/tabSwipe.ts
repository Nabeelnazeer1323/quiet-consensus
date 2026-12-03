/** Pure gesture arbitration for the Focus | Stream | Mirror | Ask pager. */
export const SWIPE_DEADZONE = 12;
export const SWIPE_AXIS_RATIO = 1.3;
export const SWIPE_EDGE = 24;
export const SWIPE_DISTANCE_RATIO = 0.3;
export const SWIPE_FLICK_VELOCITY = 0.5; // px per ms

export type Axis = "undecided" | "horizontal" | "vertical";

export function axisLock(dx: number, dy: number): Axis {
  if (Math.hypot(dx, dy) < SWIPE_DEADZONE) return "undecided";
  return Math.abs(dx) > Math.abs(dy) * SWIPE_AXIS_RATIO ? "horizontal" : "vertical";
}

/** Next tab index after a horizontal drag: past 30% of the width or a quick flick moves one tab. */
export function settleTab(current: number, dx: number, width: number, velocity: number, count: number): number {
  const far = Math.abs(dx) > width * SWIPE_DISTANCE_RATIO;
  const flick = Math.abs(velocity) > SWIPE_FLICK_VELOCITY && Math.sign(velocity) === Math.sign(dx);
  if (!far && !flick) return current;
  return Math.max(0, Math.min(count - 1, current + (dx < 0 ? 1 : -1)));
}

export function isNearEdge(x: number, width: number): boolean {
  return x < SWIPE_EDGE || x > width - SWIPE_EDGE;
}

export const SWIPE_IGNORE_SELECTOR = '[data-swipe-ignore="true"], input, textarea, [role="slider"]';
