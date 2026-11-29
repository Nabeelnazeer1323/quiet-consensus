export type InstallGuide = "ios" | "firefox-android" | "firefox-desktop" | "browser";

export interface PwaState {
  installed: boolean;
  canPrompt: boolean;
  guide: InstallGuide;
  updateReady: boolean;
}

export interface RefreshSafety {
  background: boolean;
  idleMs: number;
  blocked: boolean;
}