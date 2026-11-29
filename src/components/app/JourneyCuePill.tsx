import { motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, ChevronUp, X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Calm floating pill for a journey cue. Static when the user prefers reduced motion. */
export function JourneyCuePill({
  children,
  onClick,
  onDismiss,
  icon,
  label,
  className,
  testId,
}: {
  children: ReactNode;
  onClick?: () => void;
  onDismiss?: () => void;
  icon?: "up" | "sideways";
  label?: string;
  className?: string;
  testId: string;
}) {
  const reduce = useReducedMotion();
  const glideUp = reduce ? {} : { animate: { y: [0, -4, 0] }, transition: { duration: 1.6, repeat: Infinity, ease: "easeInOut" as const } };
  const glideSide = reduce ? {} : { animate: { x: [0, 3, 0] }, transition: { duration: 1.8, repeat: Infinity, ease: "easeInOut" as const } };
  return (
    <motion.div
      data-testid={testId}
      role="status"
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className={cn("pointer-events-auto flex items-center gap-1 rounded-full border border-line-active bg-elevated/95 text-fg shadow-analysis backdrop-blur", className)}
    >
      <button type="button" onClick={onClick} aria-label={label} className="flex min-h-10 items-center gap-2 py-2 pr-2 pl-4 text-sm">
        {icon === "up" && (
          <motion.span aria-hidden {...glideUp} className="text-signal">
            <ChevronUp className="size-4" />
          </motion.span>
        )}
        {icon === "sideways" && (
          <span aria-hidden className="flex text-fg-muted">
            <ChevronLeft className="size-4" />
            <motion.span {...glideSide}>
              <ChevronRight className="size-4" />
            </motion.span>
          </span>
        )}
        <span className={cn("whitespace-nowrap", onDismiss ? "text-[13px]" : "pr-2")}>{children}</span>
      </button>
      {onDismiss && (
        <button type="button" onClick={onDismiss} aria-label="Dismiss tip" className="mr-1.5 flex size-8 items-center justify-center rounded-full text-fg-muted hover:text-fg">
          <X className="size-3.5" />
        </button>
      )}
    </motion.div>
  );
}
