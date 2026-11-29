import { loadJourneyFlags, resetJourneyFlags, saveJourneyFlags, type JourneyFlags } from "@/platform/journeyCues";

export type { JourneyFlags };
export type JourneyFlag = keyof JourneyFlags;

export const journeyService = {
  load: (): JourneyFlags => loadJourneyFlags(),
  markDone(flag: JourneyFlag): JourneyFlags {
    const next = { ...loadJourneyFlags(), [flag]: true };
    saveJourneyFlags(next);
    return next;
  },
  reset(): JourneyFlags {
    resetJourneyFlags();
    return loadJourneyFlags();
  },
};
