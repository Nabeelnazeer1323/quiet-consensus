import { cn } from "@/lib/utils";

/** Muted one-time correction link. Fixed-height slot so the card never jumps when it fades. */
export function VoteChangeControl({
  open,
  changing,
  fading,
  onStart,
  onCancel,
  compact = false,
}: {
  open: boolean;
  changing: boolean;
  fading: boolean;
  onStart: () => void;
  onCancel: () => void;
  compact?: boolean;
}) {
  return (
    <div className={cn("flex items-center justify-center", compact ? "h-5" : "h-7")} data-testid="vote-change-slot">
      {open && (
        <button
          type="button"
          onClick={changing ? onCancel : onStart}
          className={cn(
            "text-xs text-fg-muted underline-offset-4 transition-opacity duration-400 hover:text-fg-secondary hover:underline",
            fading && !changing ? "opacity-0" : "opacity-100",
          )}
        >
          {changing ? "Cancel" : "Wrong tap? Change"}
        </button>
      )}
    </div>
  );
}
