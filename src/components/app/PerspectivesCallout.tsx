import { motion, useReducedMotion } from "motion/react";

/** Quiet pointer to the Perspectives bar, shown once on an early reveal. */
export function PerspectivesCallout() {
  const reduce = useReducedMotion();
  return (
    <motion.p
      data-testid="cue-perspectives"
      role="status"
      initial={reduce ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative self-center rounded-full border border-line-active bg-elevated px-3.5 py-1.5 text-xs text-fg-secondary after:absolute after:top-full after:left-1/2 after:size-2 after:-translate-x-1/2 after:-translate-y-1 after:rotate-45 after:border-r after:border-b after:border-line-active after:bg-elevated"
    >
      Tap to read why others voted differently
    </motion.p>
  );
}
