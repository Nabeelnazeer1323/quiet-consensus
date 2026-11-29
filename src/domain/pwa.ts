import type { InstallGuide, RefreshSafety } from "@/types/pwa";

export const REFRESH_IDLE_MS = 30_000;

/** Only refresh automatically away from an active, unfinished experience. */
export function canAutoRefresh(safety: RefreshSafety): boolean {
  return safety.background && !safety.blocked && safety.idleMs >= REFRESH_IDLE_MS;
}

export function installGuideFor(userAgent: string, touchMac = false): InstallGuide {
  if (/iPhone|iPad|iPod/i.test(userAgent) || touchMac) return "ios";
  if (/Firefox/i.test(userAgent)) return /Android/i.test(userAgent) ? "firefox-android" : "firefox-desktop";
  return "browser";
}