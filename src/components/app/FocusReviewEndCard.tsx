import { ArrowUp } from "lucide-react";

/** Last card of review mode: one tap back to the top instead of 50 swipes. */
export function FocusReviewEndCard({ onBackToTop, onBrowseStream }: { onBackToTop: () => void; onBrowseStream: () => void }) {
  return (
    <section data-testid="focus-review-end" className="flex h-full snap-start flex-col justify-center gap-6 px-7">
      <p className="font-headline text-2xl leading-snug text-fg">That's every answer in Batch #1.</p>
      <div className="flex flex-col gap-2.5">
        <button type="button" onClick={onBackToTop} className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line text-sm text-fg hover:bg-tint">
          <ArrowUp className="size-4" aria-hidden />
          Back to top
        </button>
        <button type="button" onClick={onBrowseStream} className="min-h-12 rounded-xl text-sm text-fg-secondary hover:bg-tint">
          Browse Trending in Stream View
        </button>
      </div>
    </section>
  );
}
