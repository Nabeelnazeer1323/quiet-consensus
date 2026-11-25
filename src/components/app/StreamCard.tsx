import { compactCount } from "@/domain/format";
import type { Question } from "@/types/domain";
import { MorphingResultBars } from "./MorphingResultBars";

/** Compact Stream card. Blind until voted: headline + buttons only, no tallies or hype. */
export function StreamCard({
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
      data-testid={`stream-${question.id}`}
      data-state={revealed ? "revealed" : "blind"}
      className="rounded-2xl border border-mood-border bg-mood-surface p-4"
    >
      <p className="mb-1.5 text-xs text-fg-muted">
        {question.mood === "builder" ? <span className="text-builder">From the Builder</span> : `#${question.topic}`}
      </p>
      <h3 className="mb-3 text-[15px] leading-snug font-medium text-fg">{question.prompt}</h3>
      <MorphingResultBars question={question} votedOptionId={votedOptionId} onVote={onVote} compact />
      {revealed && (
        <div className="mt-2.5 flex flex-col gap-1">
          <p className="truncate text-[13px] text-fg-secondary" title={question.plotTwist}>
            {question.plotTwist}
          </p>
          <p className="font-data text-xs text-fg-muted">
            {compactCount(question.perspectiveCount)} perspectives • {compactCount(question.totalVotes)} votes
          </p>
        </div>
      )}
    </article>
  );
}
