import { AnimatePresence, motion } from "motion/react";
import { revealHeadline } from "@/domain/reveal";
import type { Question } from "@/types/domain";
import { CalibrationPills } from "./CalibrationPills";
import { MorphingResultBars } from "./MorphingResultBars";
import type { CalibrationGuess } from "@/domain/calibration";
import { PlotTwistBanner } from "./PlotTwistBanner";

/** Full-screen Focus card. Unanswered: prompt + buttons only (no counts, no hype). */
export function QuestionCard({
  question,
  votedOptionId,
  onVote,
  calibrating = false,
  onCalibrate,
  perceptionGap,
  onOpenAnalysis,
}: {
  question: Question;
  votedOptionId: string | undefined;
  onVote: (optionId: string) => void;
  /** Vote is saved but reveal is held until the user guesses or skips. */
  calibrating?: boolean;
  onCalibrate?: (guess: CalibrationGuess | null) => void;
  perceptionGap?: string | undefined;
  onOpenAnalysis?: () => void;
}) {
  const revealed = votedOptionId !== undefined && !calibrating;
  return (
    <article
      data-mood={question.mood}
      data-testid={`card-${question.id}`}
      data-state={calibrating ? "calibrating" : revealed ? "revealed" : "blind"}
      className="flex h-full snap-start snap-always flex-col bg-mood-surface px-6 pt-5 pb-6"
    >
      <div className="flex h-[12%] items-start">
        <span
          className={
            question.mood === "builder"
              ? "rounded-full border border-mood-border px-3 py-1 text-xs text-builder"
              : "rounded-full border border-line px-3 py-1 text-xs text-fg-muted"
          }
        >
          {question.mood === "builder" ? "From the Builder" : question.topic}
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
                {revealHeadline(question, votedOptionId!)}
              </p>
              {perceptionGap && (
                <p className="rounded-xl border border-anomaly/40 px-3.5 py-2.5 text-sm text-fg" data-testid="perception-gap">
                  {perceptionGap}
                </p>
              )}
              <PlotTwistBanner text={question.plotTwist} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex min-h-[35%] flex-col justify-end gap-3">
        {calibrating ? (
          <CalibrationPills onPick={(g) => onCalibrate?.(g)} />
        ) : (
          <MorphingResultBars question={question} votedOptionId={votedOptionId} onVote={onVote} />
        )}
        {revealed && (
          <button
            onClick={onOpenAnalysis}
            className="group flex flex-col items-center gap-1.5 pt-1"
            aria-label="Explore Perspectives & X-Ray"
          >
            <span className="h-1 w-10 rounded-full bg-line transition-colors group-hover:bg-line-active" aria-hidden />
            <span className="text-sm text-fg-secondary">Explore Perspectives &amp; X-Ray</span>
            <span className="font-data text-xs text-fg-muted">{question.totalVotes.toLocaleString("en-US")} votes</span>
          </button>
        )}
      </div>
    </article>
  );
}
