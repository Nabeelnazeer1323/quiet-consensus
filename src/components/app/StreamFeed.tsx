import { useEffect, useMemo, useRef, type TouchEvent } from "react";
import { applyStreamFilter, STREAM_FILTERS, streamFilterAfterSwipe, type StreamFilter } from "@/domain/streamFilters";
import { useVotes } from "@/hooks/useVotes";
import { cn } from "@/lib/utils";
import type { Question } from "@/types/domain";
import { StreamCard } from "./StreamCard";

export function StreamFeed({
  questions,
  onOpenAnalysis,
  filter,
  onFilterChange,
}: {
  questions: Question[];
  onOpenAnalysis: (id: string) => void;
  filter: StreamFilter;
  onFilterChange: (f: StreamFilter) => void;
}) {
  const { votes, vote } = useVotes();
  const answered = useMemo(() => new Set(Object.keys(votes)), [votes]);
  const list = applyStreamFilter(questions, filter, answered);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const filterButtons = useRef<Partial<Record<StreamFilter, HTMLButtonElement>>>({});

  // Keep swiped-to headings visible without moving the page vertically.
  useEffect(() => {
    filterButtons.current[filter]?.scrollIntoView?.({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [filter]);

  const beginSwipe = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches.length === 1 ? event.touches[0] : undefined;
    touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
  };

  const endSwipe = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStart.current;
    const touch = event.changedTouches[0];
    touchStart.current = null;
    if (!start || !touch) return;
    const next = streamFilterAfterSwipe(filter, touch.clientX - start.x, touch.clientY - start.y);
    if (next !== filter) onFilterChange(next);
  };

  return (
    <div
      className="flex h-full flex-col"
      data-testid="stream-feed"
      onTouchStart={beginSwipe}
      onTouchEnd={endSwipe}
      onTouchCancel={() => { touchStart.current = null; }}
    >
      <div role="toolbar" aria-label="Filters" className="flex gap-2 overflow-x-auto border-b border-line/60 px-4 py-2.5 scrollbar-none">
        {STREAM_FILTERS.map((f) => (
          <button
            key={f.id}
            ref={(button) => { if (button) filterButtons.current[f.id] = button; }}
            aria-pressed={filter === f.id}
            onClick={() => onFilterChange(f.id)}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1 text-[13px] transition-colors",
              filter === f.id ? "border-line-active bg-elevated text-fg" : "border-line text-fg-muted hover:text-fg-secondary",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto overscroll-contain px-3 py-3" style={{ overflowAnchor: "none" }}>
        <div className="flex flex-col gap-2.5">
          {list.map((q) => (
            <StreamCard key={q.id} question={q} votedOptionId={votes[q.id]?.optionId} onVote={(o) => void vote(q.id, o)} onOpenAnalysis={() => onOpenAnalysis(q.id)} />
          ))}
          {list.length === 0 && (
            <p className="py-16 text-center text-sm text-fg-muted">
              {filter === "answered" ? "Nothing answered yet — your votes will gather here." : "No questions here yet."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
