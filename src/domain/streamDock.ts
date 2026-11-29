/** Direction hysteresis keeps the dock steady during tiny movements and elastic overscroll. */
export interface StreamDockState {
  position: number;
  travel: number;
  hidden: boolean;
}

export function nextStreamDockState(
  state: StreamDockState,
  scrollTop: number,
  maxScroll: number,
): StreamDockState {
  const end = Math.max(0, maxScroll);
  const position = Math.min(end, Math.max(0, scrollTop));
  if (position < 20 || end - position <= 4) {
    return { position, travel: 0, hidden: false };
  }
  const delta = position - state.position;
  if (delta === 0) return state;
  const travel = Math.sign(delta) === Math.sign(state.travel) ? state.travel + delta : delta;
  if (!state.hidden && travel >= 16) return { position, travel: 0, hidden: true };
  if (state.hidden && travel <= -8) return { position, travel: 0, hidden: false };
  return { position, travel, hidden: state.hidden };
}