import { Fragment, useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { PEEK_IDLE_MS, PEEK_PX } from "@/domain/journeyCues";
import { useJourneyCues } from "@/hooks/useJourneyCues";
import { isTouchDevice, prefersReducedMotion } from "@/platform/device";
import { JourneyCuePill } from "./JourneyCuePill";
import { BASELINE_PROMPT_POSITION } from "@/domain/baseline";
import { perceptionGapCopy } from "@/domain/calibration";
import { useAnonymousIdentity } from "@/hooks/useAnonymousIdentity";
import { useCalibrationPacing } from "@/hooks/useCalibrationPacing";
import { useVotes } from "@/hooks/useVotes";
import type { BaselinePromptStatus } from "@/services/calibrationService";
import { calibrationService } from "@/services/calibrationService";
import type { Question } from "@/types/domain";
import { BaselinePromptCard } from "./BaselinePromptCard";
import { QuestionCard } from "./QuestionCard";
import { EndOfBatchWorkshop } from "./EndOfBatchWorkshop";
import { buildFocusDeck } from "@/domain/focusDeck";

/**
 * Snap feed of questions this persona hadn't answered when the deck opened.
 * Cards answered during the session stay revealed in place; previously answered ones
 * live in Stream (prevents cherry-picking). Parent keys this by profile id.
 * Calibration pacing counts Focus answers only.
 */
export function FocusFeed({
  questions,
  baselineStatus,
  onOpenAnalysis,
  onSuggest,
  onBrowseTrending,
}: {
  questions: Question[];
  baselineStatus: BaselinePromptStatus;
  onOpenAnalysis: (id: string) => void;
  onSuggest: () => void;
  onBrowseTrending: () => void;
}) {
  const { votes, vote } = useVotes();
  const { profile, updateDemographics } = useAnonymousIdentity();
  const pacing = useCalibrationPacing(profile!.id);
  const [deck] = useState(() => buildFocusDeck(questions, new Set(Object.keys(votes))));
  const [showBaseline] = useState(() => baselineStatus === "pending" && !profile?.demographics?.ageBracket);
  const [calibrating, setCalibrating] = useState<string | null>(null);
  const { cue, flags, markDone, setOverlay } = useJourneyCues();
  // The calibration guess holds attention like a sheet: no cue on top of it.
  useEffect(() => setOverlay("calibration", calibrating !== null), [calibrating, setOverlay]);
  const feedRef = useRef<HTMLDivElement>(null);
  const peeked = useRef(false);
  const [touch, setTouch] = useState(true);
  useEffect(() => setTouch(isTouchDevice()), []);
  const nextCue = cue === "nextQuestion";
  const [lastVoted, setLastVoted] = useState<string | null>(null);

  const nextItemTop = () => {
    const el = feedRef.current;
    const second = el?.children[1] as HTMLElement | undefined;
    return second?.offsetTop ?? el?.clientHeight ?? 0;
  };

  // Moving past the first card retires the "next question" cue for good.
  const onScroll = () => {
    const el = feedRef.current;
    if (!el || flags.hasAdvancedFocusCard) return;
    if (el.scrollTop >= el.clientHeight * 0.5) markDone("hasAdvancedFocusCard");
  };

  // One gentle peek toward the next card after a short idle; any touch, wheel or key cancels it.
  useEffect(() => {
    if (!nextCue || peeked.current || prefersReducedMotion()) return;
    const el = feedRef.current;
    if (!el) return;
    let back: ReturnType<typeof setTimeout> | undefined;
    const restore = () => {
      el.style.scrollSnapType = "";
    };
    const cancel = () => {
      clearTimeout(start);
      window.removeEventListener("pointerdown", cancel);
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("keydown", cancel);
    };
    const start = setTimeout(() => {
      cancel();
      if (el.scrollTop > 4) return;
      peeked.current = true;
      el.style.scrollSnapType = "none";
      el.scrollTo?.({ top: PEEK_PX, behavior: "smooth" });
      back = setTimeout(() => {
        el.scrollTo?.({ top: 0, behavior: "smooth" });
        setTimeout(restore, 450);
      }, 420);
    }, PEEK_IDLE_MS);
    window.addEventListener("pointerdown", cancel, { passive: true });
    window.addEventListener("wheel", cancel, { passive: true });
    window.addEventListener("keydown", cancel);
    return () => {
      cancel();
      if (back) clearTimeout(back);
    };
  }, [nextCue]);

  const handleVote = (q: Question, optionId: string) => {
    if (votes[q.id] || calibrating === q.id) return;
    if (pacing.onAnswered(q)) setCalibrating(q.id);
    setLastVoted(q.id);
    void vote(q.id, optionId);
  };

  const baseline = (
    <BaselinePromptCard
      demographics={profile?.demographics}
      onChange={(d) => {
        void updateDemographics(d).then(() => {
          const next = { ...profile?.demographics, ...d };
          if (next.ageBracket && next.field) void calibrationService.setBaselinePromptStatus(profile!.id, "done");
        });
      }}
      onSkip={() => void calibrationService.setBaselinePromptStatus(profile!.id, "skipped")}
    />
  );

  return (
    <div className="relative h-full">
    <div ref={feedRef} onScroll={onScroll} className="h-full snap-y snap-mandatory overflow-y-scroll overscroll-contain scrollbar-none" data-testid="focus-feed">
      {deck.map((q, i) => {
        const optionId = votes[q.id]?.optionId;
        const rec = pacing.results[q.id];
        return (
          <Fragment key={q.id}>
            {showBaseline && i === Math.min(BASELINE_PROMPT_POSITION, deck.length) && baseline}
            <QuestionCard
              question={q}
              votedOptionId={optionId}
              onVote={(o) => handleVote(q, o)}
              calibrating={calibrating === q.id}
              onCalibrate={(g) => {
                pacing.record(q.id, g, q.distribution[optionId ?? ""] ?? 0);
                setCalibrating(null);
              }}
              onOpenAnalysis={() => onOpenAnalysis(q.id)}
              perceptionGap={rec?.guess ? perceptionGapCopy(rec.guess, rec.actualPct) : undefined}
              showPerspectivesCue={cue === "perspectives" && lastVoted === q.id}
              reserveCueSpace={nextCue && i === 0}
            />
          </Fragment>
        );
      })}
      {showBaseline && deck.length < BASELINE_PROMPT_POSITION && baseline}
      <EndOfBatchWorkshop onSuggest={onSuggest} onBrowseTrending={onBrowseTrending} />
    </div>
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center pb-[max(env(safe-area-inset-bottom),1rem)]">
      <AnimatePresence>
        {nextCue && (
          <JourneyCuePill
            testId="cue-next-question"
            icon="up"
            onClick={() => {
              feedRef.current?.scrollTo?.({ top: nextItemTop(), behavior: prefersReducedMotion() ? "auto" : "smooth" });
              markDone("hasAdvancedFocusCard");
            }}
          >
            {touch ? "Swipe up for next question" : "Scroll or tap for next question"}
          </JourneyCuePill>
        )}
      </AnimatePresence>
    </div>
    </div>
  );
}
