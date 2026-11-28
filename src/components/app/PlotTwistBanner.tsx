import { motion } from "motion/react";
import { analysisFact } from "@/domain/reveal";

export function PlotTwistBanner({ text }: { text: string }) {
  return (
    <motion.p
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35, duration: 0.4 }}
      className="rounded-xl border border-line bg-tint px-3.5 py-2.5 text-sm leading-snug text-fg-secondary"
    >
      {analysisFact(text)}
    </motion.p>
  );
}
