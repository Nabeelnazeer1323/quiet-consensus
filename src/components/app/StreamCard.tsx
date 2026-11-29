import { compactCount } from "@/domain/format";
import { analysisFact } from "@/domain/reveal";
import type { Question } from "@/types/domain";
import { MorphingResultBars } from "./MorphingResultBars";
import { VoteChangeControl } from "./VoteChangeControl";
import { useVoteChange } from "@/hooks/useVoteChange";

/** Compact Stream card. Blind until voted: headline + buttons only, no tallies or hype. */
export function StreamCard({
  question,
  votedOptionId,
  onVote,
  onOpenAnalysis,
}: {
  question: Question;
  votedOptionId: string | undefined;
  onVote: (optionId: string) => void;
  onOpenAnalysis?: () => void;
}) {
  const change = useVoteChange(question.id);
  const shownVote = change.changing ? undefined : votedOptionId;
  const revealed = shownVote !== undefined;
  const fact = analysisFact(question.plotTwist);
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
      <MorphingResultBars
        question={question}
        votedOptionId={shownVote}
        onVote={change.changing ? (o) => void change.pick(o) : onVote}
        originalOptionId={change.changing ? change.originalOptionId : undefined}
        compact
      />
      {votedOptionId !== undefined && (
        <VoteChangeControl open={change.open} changing={change.changing} fading={change.fading} onStart={change.start} onCancel={change.cancel} compact />
      )}
      {revealed && (
        <button onClick={() => { change.lock(); onOpenAnalysis?.(); }} aria-label="Open perspectives" className="mt-2.5 flex w-full flex-col gap-1 text-left">
          <p className="truncate text-[13px] text-fg-secondary" title={fact}>
            {fact}
          </p>
          <p className="font-data text-xs text-fg-muted">
            {compactCount(question.perspectiveCount)} perspectives • {compactCount(question.totalVotes)} votes
          </p>
        </button>
      )}
    </article>
  );
}
