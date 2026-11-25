import type { ViewMode } from "@/types/domain";
import { cn } from "@/lib/utils";

const MODES: { id: ViewMode; label: string }[] = [
  { id: "focus", label: "Focus" },
  { id: "stream", label: "Stream" },
];

export function ViewToggle({ value, onChange }: { value: ViewMode; onChange: (v: ViewMode) => void }) {
  return (
    <div role="tablist" aria-label="View mode" className="inline-flex rounded-full border border-line bg-surface p-1">
      {MODES.map((m) => (
        <button
          key={m.id}
          role="tab"
          aria-selected={value === m.id}
          onClick={() => onChange(m.id)}
          className={cn(
            "min-h-9 rounded-full px-4 text-sm transition-colors",
            value === m.id ? "bg-elevated text-fg" : "text-fg-muted hover:text-fg-secondary",
          )}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
