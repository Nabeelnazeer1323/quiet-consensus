import { motion, useReducedMotion } from "motion/react";
import { ChevronUp } from "lucide-react";

/** Review mode, index 0: calm completion note. Slightly short so Question #1 peeks up (same pattern as Card #0). */
export function FocusReviewHeroCard({
  total,
  touch,
  onReview,
  onAsk,
  onOpenMirror,
}: {
  total: number;
  touch: boolean;
  onReview: () => void;
  onAsk: () => void;
  onOpenMirror: () => void;
}) {
  const reduce = useReducedMotion();
  const glide = reduce ? {} : { animate: { y: [0, -5, 0] }, transition: { duration: 2.4, repeat: Infinity, ease: "easeInOut" as const } };
  return (
    <section data-testid="focus-review-hero" className="flex h-[calc(100%-28px)] snap-start snap-always flex-col bg-mood-surface px-7 pt-10 pb-6">
      <div className="flex flex-1 flex-col justify-center gap-5">
        <span className="self-start rounded-full border border-line px-3 py-1 text-xs text-fg-muted">Batch #1 complete</span>
        <h1 className="font-headline text-3xl leading-tight text-fg">You've answered all {total} questions.</h1>
        <p className="text-base text-fg-secondary">Your answers and how everyone split are below, whenever you want to look back.</p>
        <div className="mt-2 flex flex-col gap-2.5">
          <button type="button" onClick={onAsk} className="min-h-12 rounded-xl bg-signal text-sm font-medium text-signal-fg">
            Ask a question
          </button>
          <button type="button" onClick={onOpenMirror} className="min-h-12 rounded-xl border border-line text-sm text-fg-secondary hover:bg-tint">
            Open your Mirror
          </button>
        </div>
      </div>
      <button type="button" onClick={onReview} className="mx-auto flex min-h-11 flex-col items-center gap-1 px-4 py-2 text-sm text-fg-muted">
        <motion.span aria-hidden {...glide} className="text-signal">
          <ChevronUp className="size-5" />
        </motion.span>
        {touch ? "Swipe up to review answers" : "Scroll or tap to review answers"}
      </button>
    </section>
  );
}
