/** Haptics adapter. Web: navigator.vibrate (no-op where unsupported, e.g. iOS Safari). Native: swap for @capacitor/haptics. */
export const haptics = {
  tap(): void {
    try {
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") navigator.vibrate(10);
    } catch {
      /* no-op */
    }
  },
};
