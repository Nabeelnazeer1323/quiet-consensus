/** Device-wide onboarding flags, stored apart from votes. "Clear All Local Data" wipes them via the aqa. prefix. */
import { readJSON, removeKey, writeJSON } from "./storage";

export interface JourneyFlags {
  hasAdvancedFocusCard: boolean;
  hasOpenedPerspectives: boolean;
  hasSwitchedTab: boolean;
  /** Visited the Mirror tab (spec name: "You") after it unlocked. */
  hasVisitedYouAfterUnlock: boolean;
}

export const EMPTY_JOURNEY: JourneyFlags = {
  hasAdvancedFocusCard: false,
  hasOpenedPerspectives: false,
  hasSwitchedTab: false,
  hasVisitedYouAfterUnlock: false,
};

const KEY = "journeyCues";

export function loadJourneyFlags(): JourneyFlags {
  return { ...EMPTY_JOURNEY, ...readJSON<Partial<JourneyFlags>>(KEY, {}) };
}
export function saveJourneyFlags(flags: JourneyFlags): void {
  writeJSON(KEY, flags);
}
export function resetJourneyFlags(): void {
  removeKey(KEY);
}
