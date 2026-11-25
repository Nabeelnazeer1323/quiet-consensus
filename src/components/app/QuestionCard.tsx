import { AnimatePresence, motion } from "motion/react";
import { revealHeadline } from "@/domain/reveal";
import type { Question } from "@/types/domain";
import { MorphingResultBars } from "./MorphingResultBars";
import { PlotTwistBanner } from "./PlotTwistBanner";

/** Full-screen Focus card. Unanswered: prompt + buttons only (no counts, no hype). */
export function QuestionCard({
  question,
  votedOptionId,
  onVote,
}: {
  question: Question;
  votedOptionId: string | undefined;
  onVote: (optionId: string) => void;
}) {
  const revealed = votedOptionId !== undefined;
  return (
    <article
      data-mood={question.mood}
      data-testid={`card-${question.id}`}
      data-state={revealed ? "revealed" : "blind"}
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
                {revealHeadline(question, votedOptionId)}
              </p>
              <PlotTwistBanner text={question.plotTwist} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex min-h-[35%] flex-col justify-end gap-3">
        <MorphingResultBars question={question} votedOptionId={votedOptionId} onVote={onVote} />
        {revealed && (
          <p className="pt-1 text-center font-data text-xs text-fg-muted">
            {question.totalVotes.toLocaleString("en-US")} votes
          </p>
        )}
      </div>
    </article>
  );
}
