/** Closing card of the Focus deck: no dead end, two clear next steps. */
export function EndOfBatchWorkshop({
  onSuggest,
  onBrowseTrending,
  onReviewAll,
}: {
  onSuggest: () => void;
  onBrowseTrending: () => void;
  /** Shown once every question is answered: switch Focus into review mode. */
  onReviewAll?: (() => void) | undefined;
}) {
  return (
    <section className="flex h-full snap-start flex-col justify-center gap-6 px-7" data-testid="end-of-deck">
      <div className="flex flex-col gap-3">
        <p className="font-headline text-2xl leading-snug text-fg">You've reached the end of Batch #1.</p>
        <p className="text-fg-secondary">Right now it's just a small founding group shaping this together.</p>
      </div>
      <div className="rounded-2xl border border-line p-4">
        <h3 className="mb-2 text-xs uppercase tracking-wider text-fg-muted">In the Pipeline</h3>
        <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm text-fg-secondary">
          <li>Batch #2 questions, picked from founding-member suggestions.</li>
          <li>City-by-city perspectives once enough people join.</li>
        </ul>
      </div>
      <div className="flex flex-col gap-2.5">
        <button onClick={onSuggest} className="min-h-12 rounded-xl bg-signal text-sm font-medium text-signal-fg">
          Ask a question
        </button>
        <button onClick={onBrowseTrending} className="min-h-12 rounded-xl border border-line text-sm text-fg-secondary hover:bg-tint">
          Browse Trending in Stream View
        </button>
        {onReviewAll && (
          <button onClick={onReviewAll} className="min-h-11 text-sm text-fg-muted underline-offset-4 hover:underline">
            Review all answers
          </button>
        )}
      </div>
    </section>
  );
}
