import type { InstallGuide } from "@/types/pwa";

export const UPDATE_CHECK_INTERVAL_MS = 3 * 60_000;

export function shouldCheckUpdate(now: number, lastCheck: number | null): boolean {
  return lastCheck === null || now - lastCheck >= UPDATE_CHECK_INTERVAL_MS;
}

export function installGuideFor(userAgent: string, touchMac = false): InstallGuide {
  if ((/iPhone|iPad|iPod/i.test(userAgent) || touchMac) && /Safari/i.test(userAgent) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(userAgent)) return "ios";
  if (/Firefox/i.test(userAgent) && /Android/i.test(userAgent)) return "firefox-android";
  return "browser";
}