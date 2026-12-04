import { motion, useReducedMotion } from "motion/react";
import { ChevronUp } from "lucide-react";

/** Card #0: shown once to people with no answers. Slightly short so Question #1 peeks up below it. */
export function FocusIntroCard({ touch, onBegin }: { touch: boolean; onBegin: () => void }) {
  const reduce = useReducedMotion();
  const glide = reduce ? {} : { animate: { y: [0, -5, 0] }, transition: { duration: 2.4, repeat: Infinity, ease: "easeInOut" as const } };
  return (
    <section
      data-testid="focus-intro"
      className="flex h-[calc(100%-28px)] snap-start snap-always flex-col bg-mood-surface px-7 pt-10 pb-6"
    >
      <div className="flex flex-1 flex-col justify-center gap-5">
        <h1 className="font-headline text-3xl leading-tight text-fg">See where you actually stand.</h1>
        <p className="text-base text-fg-secondary">
          Honest, anonymous questions on life, money, and what people rarely admit out loud.
        </p>
        <ul className="mt-2 flex flex-col gap-3 text-sm text-fg-secondary">
          <li><span className="font-medium text-fg">Tap</span> your honest answer — results unlock after you vote.</li>
          <li><span className="font-medium text-fg">See the twist</span> — how people older, richer, or different from you split.</li>
          <li><span className="font-medium text-fg">Build your mirror</span> — every answer quietly shapes your Mirror portrait.</li>
        </ul>
      </div>
      <button
        type="button"
        onClick={onBegin}
        className="mx-auto flex min-h-11 flex-col items-center gap-1 px-4 py-2 text-sm text-fg-muted"
      >
        <motion.span aria-hidden {...glide} className="text-signal">
          <ChevronUp className="size-5" />
        </motion.span>
        {touch ? "Swipe up to begin" : "Scroll or tap to begin"}
      </button>
    </section>
  );
}
