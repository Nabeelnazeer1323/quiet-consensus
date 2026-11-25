import { useState } from "react";
import { useVotes } from "@/hooks/useVotes";
import type { Question } from "@/types/domain";
import { QuestionCard } from "./QuestionCard";

/**
 * Snap feed of questions this persona hadn't answered when the deck opened.
 * Cards answered during the session stay revealed in place; previously answered ones
 * live in Stream (prevents cherry-picking). Parent keys this by profile id.
 */
export function FocusFeed({ questions }: { questions: Question[] }) {
  const { votes, vote } = useVotes();
  const [deck] = useState(() => questions.filter((q) => !votes[q.id]));

  return (
    <div className="h-full snap-y snap-mandatory overflow-y-scroll overscroll-contain scrollbar-none" data-testid="focus-feed">
      {deck.map((q) => (
        <QuestionCard key={q.id} question={q} votedOptionId={votes[q.id]?.optionId} onVote={(o) => void vote(q.id, o)} />
      ))}
      <section className="flex h-full snap-start flex-col items-center justify-center gap-3 px-8 text-center" data-testid="end-of-deck">
        <p className="font-headline text-2xl text-fg">You've reached the end of Batch #1.</p>
        <p className="text-sm text-fg-muted">The workshop for Batch #2 arrives in a later step.</p>
      </section>
    </div>
  );
}
