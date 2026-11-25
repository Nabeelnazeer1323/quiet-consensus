import { motion } from "motion/react";
import { GUESS_PILLS, type CalibrationGuess } from "@/domain/calibration";

export function CalibrationPills({ onPick }: { onPick: (g: CalibrationGuess | null) => void }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-2.5" data-testid="calibration">
      <p className="text-center text-sm text-fg-secondary">What % of people do you think answered the same as you?</p>
      <div className="grid grid-cols-3 gap-2">
        {GUESS_PILLS.map((p) => (
          <button
            key={p.id}
            onClick={() => onPick(p.id)}
            className="min-h-[52px] rounded-2xl border border-line bg-surface px-2 text-sm leading-tight text-fg transition-colors hover:bg-elevated"
          >
            {p.label}
          </button>
        ))}
      </div>
      <button onClick={() => onPick(null)} className="mx-auto px-3 py-1 text-xs text-fg-muted underline-offset-4 hover:underline">
        Skip
      </button>
    </motion.div>
  );
}
