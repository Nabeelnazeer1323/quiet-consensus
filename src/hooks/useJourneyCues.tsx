import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { nextCueDelay, nextJourneyCue, TABS_CUE_TIMEOUT_MS, type JourneyCue } from "@/domain/journeyCues";
import { journeyService, type JourneyFlag, type JourneyFlags } from "@/services/journeyService";
import { EMPTY_JOURNEY } from "@/platform/journeyCues";
import type { ViewMode } from "@/types/domain";
import { useVotes } from "./useVotes";

interface JourneyState {
  cue: JourneyCue | null;
  flags: JourneyFlags;
  markDone(flag: JourneyFlag): void;
  setOverlay(name: string, open: boolean): void;
  reportView(view: ViewMode): void;
  reset(): void;
  /** Focus showed Card #0 this session: the next-question cue becomes a slower fallback. */
  sawIntro: boolean;
  setIntroSeen(seen: boolean): void;
}

const Ctx = createContext<JourneyState | null>(null);

/** One just-in-time cue at a time; each retires for good once its action is done. */
export function JourneyProvider({ children }: { children: ReactNode }) {
  const { votes, ready } = useVotes();
  const [flags, setFlags] = useState<JourneyFlags>(EMPTY_JOURNEY);
  const [loaded, setLoaded] = useState(false);
  const [overlays, setOverlays] = useState<ReadonlySet<string>>(() => new Set());
  const [view, setView] = useState<ViewMode>("focus");
  const [shown, setShown] = useState<JourneyCue | null>(null);
  const hadOverlay = useRef(false);
  const [sawIntro, setIntroSeen] = useState(false);

  useEffect(() => {
    setFlags(journeyService.load());
    setLoaded(true);
  }, []);

  const overlayOpen = overlays.size > 0;
  const answered = Object.keys(votes).length;
  const candidate = loaded && ready ? nextJourneyCue(flags, { answered, view, overlayOpen }) : null;

  useEffect(() => {
    if (overlayOpen) hadOverlay.current = true;
  }, [overlayOpen]);

  useEffect(() => {
    if (!candidate) {
      setShown(null);
      return;
    }
    const delay = nextCueDelay({ sawIntro: sawIntro && candidate === "nextQuestion", afterOverlay: hadOverlay.current });
    const t = setTimeout(() => {
      hadOverlay.current = false;
      setShown(candidate);
    }, delay);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [candidate]);

  const markDone = useCallback((flag: JourneyFlag) => {
    setFlags((f) => (f[flag] ? f : journeyService.markDone(flag)));
  }, []);

  // Tabs cue retires after 6s on its own.
  useEffect(() => {
    if (shown !== "tabs") return;
    const t = setTimeout(() => markDone("hasSwitchedTab"), TABS_CUE_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [shown, markDone]);

  const setOverlay = useCallback((name: string, open: boolean) => {
    setOverlays((s) => {
      if (s.has(name) === open) return s;
      const next = new Set(s);
      if (open) next.add(name);
      else next.delete(name);
      return next;
    });
  }, []);

  const reset = useCallback(() => setFlags(journeyService.reset()), []);

  const value = useMemo(
    () => ({ cue: candidate && shown === candidate ? shown : null, flags, markDone, setOverlay, reportView: setView, reset, sawIntro, setIntroSeen }),
    [candidate, shown, flags, markDone, setOverlay, reset, sawIntro],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useJourneyCues(): JourneyState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useJourneyCues must be used inside JourneyProvider");
  return v;
}
