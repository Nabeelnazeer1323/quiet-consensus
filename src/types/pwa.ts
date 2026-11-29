export type InstallGuide = "ios" | "firefox-android" | "browser";

export interface PwaState {
  installed: boolean;
  canPrompt: boolean;
  guide: InstallGuide;
  updateReady: boolean;
}
