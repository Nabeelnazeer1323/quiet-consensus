import type { ViewMode } from "@/types/domain";
import { cn } from "@/lib/utils";

const MODES: { id: ViewMode; label: string }[] = [
  { id: "focus", label: "Focus" },
  { id: "stream", label: "Stream" },
  { id: "mirror", label: "Mirror" },
  { id: "ask", label: "Ask" },
];

export function ViewToggle({
  value,
  onChange,
  progress,
  dragging = false,
  pulseMirror = false,
}: {
  value: ViewMode;
  onChange: (v: ViewMode) => void;
  /** 0..3 position of the pager, so the indicator follows a drag. */
  progress?: number;
  dragging?: boolean;
  pulseMirror?: boolean;
}) {
  const pos = progress ?? MODES.findIndex((m) => m.id === value);
  return (
    <div role="tablist" aria-label="View mode" className="relative grid grid-cols-4 rounded-full border border-line bg-surface p-1">
      <span
        aria-hidden
        className={cn("absolute inset-y-1 left-1 rounded-full bg-elevated", !dragging && "transition-transform duration-300 ease-out motion-reduce:transition-none")}
        style={{ width: "calc((100% - 0.5rem) / 4)", transform: `translateX(${Math.max(0, Math.min(MODES.length - 1, pos)) * 100}%)` }}
      />
      {MODES.map((m) => (
        <button
          key={m.id}
          role="tab"
          aria-selected={value === m.id}
          onClick={() => onChange(m.id)}
          className={cn(
            "relative min-h-9 whitespace-nowrap rounded-full px-2.5 text-sm transition-colors",
            value === m.id ? "text-fg" : "text-fg-muted hover:text-fg-secondary",
          )}
        >
          {m.label}
          {pulseMirror && m.id === "mirror" && (
            <span aria-hidden data-testid="mirror-pulse" className="absolute top-1.5 right-2 size-1.5 rounded-full bg-signal motion-safe:animate-pulse" />
          )}
        </button>
      ))}
    </div>
  );
}
