import { UserRound } from "lucide-react";
import type { ViewMode } from "@/types/domain";
import { ViewToggle } from "./ViewToggle";

export function AppHeader({
  view,
  onViewChange,
  onOpenProfile,
  progress,
  dragging,
  pulseMirror = false,
}: {
  view: ViewMode;
  onViewChange: (v: ViewMode) => void;
  onOpenProfile: () => void;
  progress?: number;
  dragging?: boolean;
  pulseMirror?: boolean;
}) {
  return (
    <header className="pt-safe relative z-10 flex items-center justify-between gap-3 border-b border-line/60 bg-canvas/90 px-4 py-3 backdrop-blur">
      <span className="w-10 shrink-0 font-headline text-lg text-fg-secondary" aria-hidden>
        ◐
      </span>
      <ViewToggle pulseMirror={pulseMirror} value={view} onChange={onViewChange} {...(progress !== undefined ? { progress } : {})} {...(dragging !== undefined ? { dragging } : {})} />
      <button
        onClick={onOpenProfile}
        aria-label="Open settings"
        className="flex size-10 items-center justify-center rounded-full border border-line text-fg-secondary transition-colors hover:border-line-active hover:text-fg"
      >
        <UserRound className="size-[18px]" strokeWidth={1.5} />
      </button>
    </header>
  );
}
