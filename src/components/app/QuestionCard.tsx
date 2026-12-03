import { AnimatePresence, motion } from "motion/react";
import { revealHeadline } from "@/domain/reveal";
import type { Question } from "@/types/domain";
import { CalibrationPills } from "./CalibrationPills";
import { MorphingResultBars } from "./MorphingResultBars";
import type { CalibrationGuess } from "@/domain/calibration";
import { PlotTwistBanner } from "./PlotTwistBanner";
import { AnalysisPreviewButton } from "./AnalysisPreviewButton";
import { VoteChangeControl } from "./VoteChangeControl";
import { PerspectivesCallout } from "./PerspectivesCallout";
import { useVoteChange } from "@/hooks/useVoteChange";
import { useEffect, useRef } from "react";
import { useDwell } from "@/hooks/useDwell";
import { CATEGORY_LABELS } from "@/domain/streamFilters";

/** Full-screen Focus card. Unanswered: prompt + buttons only (no counts, no hype). */
export function QuestionCard({
  question,
  votedOptionId,
  onVote,
  fact,
  calibrating = false,
  onCalibrate,
  perceptionGap,
  onOpenAnalysis,
  showPerspectivesCue = false,
  reserveCueSpace = false,
}: {
  question: Question;
  votedOptionId: string | undefined;
  onVote: (optionId: string, dwellMs: number) => void;
  /** Analysis fact for the current answer (personalised by the parent). */
  fact?: string;
  /** Vote is saved but reveal is held until the user guesses or skips. */
  calibrating?: boolean;
  onCalibrate?: (guess: CalibrationGuess | null) => void;
  perceptionGap?: string | undefined;
  onOpenAnalysis?: () => void;
  showPerspectivesCue?: boolean;
  /** Leave room at the bottom for the floating "next question" pill. */
  reserveCueSpace?: boolean;
}) {
  const change = useVoteChange(question.id);
  const shownVote = change.changing ? undefined : votedOptionId;
  const revealed = shownVote !== undefined && !calibrating;
  const ref = useRef<HTMLElement>(null);
  const dwell = useDwell(ref);
  const { open: changeOpen, lock: lockChange } = change;
  // Swiping to another card locks the correction for good.
  useEffect(() => {
    const el = ref.current;
    if (!changeOpen || !el || typeof IntersectionObserver === "undefined") return;
    let seen = false; // only lock after this card was on screen (votes cast in Stream leave it offscreen)
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e) return;
        if (e.intersectionRatio >= 0.5) seen = true;
        else if (seen) lockChange();
      },
      { threshold: [0, 0.5] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [changeOpen, lockChange]);
  return (
    <article
      ref={ref}
      data-mood={question.mood}
      data-testid={`card-${question.id}`}
      data-state={calibrating ? "calibrating" : revealed ? "revealed" : "blind"}
      className={reserveCueSpace ? "flex h-full snap-start snap-always flex-col bg-mood-surface px-6 pt-5 pb-20 transition-[padding]" : "flex h-full snap-start snap-always flex-col bg-mood-surface px-6 pt-5 pb-6 transition-[padding]"}
    >
      <div className="flex h-[12%] items-start">
        <span
          className={
            question.mood === "builder"
              ? "rounded-full border border-mood-border px-3 py-1 text-xs text-builder"
              : "rounded-full border border-line px-3 py-1 text-xs text-fg-muted"
          }
        >
          {question.mood === "builder" ? "From the Builder" : CATEGORY_LABELS[question.category]}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-center gap-4">
        <h2 className={revealed ? "font-headline text-2xl leading-snug text-fg-secondary transition-all" : "font-headline text-[1.85rem] leading-tight text-fg transition-all"}>
          {question.prompt}
        </h2>
        <AnimatePresence>
          {revealed && (
            <motion.div key="reveal" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-3">
              <p className="font-headline text-xl text-fg" role="status">
                {shownVote !== undefined && revealHeadline(question, shownVote)}
              </p>
              {perceptionGap && (
                <p className="rounded-xl border border-anomaly/40 px-3.5 py-2.5 text-sm text-fg" data-testid="perception-gap">
                  {perceptionGap}
                </p>
              )}
              <PlotTwistBanner text={fact ?? question.plotTwist} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex min-h-[35%] flex-col justify-end gap-3">
        {calibrating ? (
          <CalibrationPills onPick={(g) => onCalibrate?.(g)} />
        ) : (
          <MorphingResultBars
            question={question}
            votedOptionId={shownVote}
            onVote={change.changing ? (o) => void change.pick(o) : (o) => onVote(o, dwell())}
            originalOptionId={change.changing ? change.originalOptionId : undefined}
          />
        )}
        {!calibrating && votedOptionId !== undefined && (
          <VoteChangeControl open={change.open} changing={change.changing} fading={change.fading} onStart={change.start} onCancel={change.cancel} />
        )}
        {revealed && shownVote !== undefined && showPerspectivesCue && <PerspectivesCallout />}
        {revealed && shownVote !== undefined && (
          <AnalysisPreviewButton question={question} optionId={shownVote} onOpen={() => { lockChange(); onOpenAnalysis?.(); }} />
        )}
      </div>
    </article>
  );
}
