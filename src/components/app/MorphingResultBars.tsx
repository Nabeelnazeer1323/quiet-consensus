import { motion } from "motion/react";
import { Check } from "lucide-react";
import type { Question } from "@/types/domain";
import { cn } from "@/lib/utils";

const spring = { type: "spring", stiffness: 260, damping: 30 } as const;

/** Answer buttons that morph in place into result bars once a vote exists. */
export function MorphingResultBars({
  question,
  votedOptionId,
  onVote,
  compact = false,
  originalOptionId,
}: {
  question: Question;
  votedOptionId: string | undefined;
  onVote: (optionId: string) => void;
  compact?: boolean;
  /** While correcting a vote: the accidental pick, subtly marked among selectable options. */
  originalOptionId?: string | undefined;
}) {
  const revealed = votedOptionId !== undefined;
  return (
    <div className={cn("flex flex-col", compact ? "gap-1.5" : "gap-2.5")} role="group" aria-label="Answers">
      {question.options.map((o) => {
        const pct = Math.round(question.distribution[o.id] ?? 0);
        const mine = o.id === votedOptionId;
        const original = !revealed && o.id === originalOptionId;
        return (
          <motion.button
            key={o.id}
            layout
            transition={spring}
            disabled={revealed}
            onClick={() => onVote(o.id)}
            data-original={original || undefined}
            aria-label={revealed ? `${o.label}: ${pct}%${mine ? " (your vote)" : ""}` : original ? `${o.label} (current pick)` : o.label}
            className={cn(
              "relative w-full overflow-hidden rounded-2xl border text-left transition-colors",
              compact ? "min-h-11 px-3.5 text-sm" : "min-h-[52px] px-4 text-base",
              revealed
                ? cn("cursor-default bg-bar-track", mine ? "border-line-active" : "border-transparent")
                : cn("bg-surface text-fg hover:bg-elevated active:scale-[0.99]", original ? "border-dashed border-line-active text-fg-secondary" : "border-line"),
            )}
          >
            {revealed && (
              <motion.span
                aria-hidden
                className={cn("absolute inset-y-0 left-0", mine ? "bg-bar-user/35" : "bg-bar-fill/50")}
                initial={{ width: "100%" }}
                animate={{ width: `${pct}%` }}
                transition={{ ...spring, delay: mine ? 0 : 0.06 }}
              />
            )}
            <span className="relative flex min-h-[inherit] items-center justify-between gap-3 py-2">
              <span className={cn("flex items-center gap-2", revealed && !mine && "text-fg-secondary", mine && "text-fg")}>
                {mine && <Check className="size-4 text-bar-user" strokeWidth={2} />}
                {o.label}
              </span>
              {revealed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.15 }}
                  className={cn("font-data tabular-nums", compact ? "text-xs" : "text-sm", mine ? "text-fg" : "text-fg-muted")}
                >
                  {pct}%
                </motion.span>
              )}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
