import { TRAIT_UNLOCK_ANSWERS } from "@/domain/traits";
import type { JourneyFlags } from "@/platform/journeyCues";
import type { ViewMode } from "@/types/domain";

export type JourneyCue = "nextQuestion" | "perspectives" | "tabs" | "mirror";

export const CUE_DELAY_MS = 800;
export const CUE_RETURN_MS = 300;
export const PEEK_IDLE_MS = 1500;
export const PEEK_PX = 28;
export const TABS_CUE_TIMEOUT_MS = 6000;
/** After Card #0 the person has already swiped, so the next-question cue is a quiet fallback. */
export const INTRO_CUE_DELAY_MS = 3500;
export const INTRO_CUE_RETURN_MS = 400;

/** Delay before a cue appears: on reveal, or after a sheet/dialog closes. */
export function nextCueDelay(o: { sawIntro: boolean; afterOverlay: boolean }): number {
  if (o.sawIntro) return o.afterOverlay ? INTRO_CUE_RETURN_MS : INTRO_CUE_DELAY_MS;
  return o.afterOverlay ? CUE_RETURN_MS : CUE_DELAY_MS;
}
/** Mirror "taking shape" cue appears once the trait spectrums unlock. */
export const MIRROR_UNLOCK_ANSWERS = TRAIT_UNLOCK_ANSWERS;

export interface CueContext {
  answered: number;
  view: ViewMode;
  /** Any sheet, dialog or vote-correction edit is open. */
  overlayOpen: boolean;
  /** A sheet claimed the current vote (e.g. a future vote-6 passphrase prompt). */
  voteClaimed?: boolean;
}

/** At most one cue, highest priority first; none while anything else holds the user's attention. */
export function nextJourneyCue(f: JourneyFlags, c: CueContext): JourneyCue | null {
  if (c.overlayOpen || c.voteClaimed) return null;
  if (!f.hasAdvancedFocusCard && c.answered >= 1 && c.view === "focus") return "nextQuestion";
  if (!f.hasOpenedPerspectives && c.answered >= 2 && c.answered <= 3 && c.view === "focus") return "perspectives";
  if (!f.hasSwitchedTab && c.answered >= 4) return "tabs";
  if (!f.hasVisitedYouAfterUnlock && c.answered >= MIRROR_UNLOCK_ANSWERS && c.view !== "mirror") return "mirror";
  return null;
}
