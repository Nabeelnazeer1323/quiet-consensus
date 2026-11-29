import { useEffect, useMemo, useRef } from "react";
import { applyStreamFilter, STREAM_FILTERS, type StreamFilter } from "@/domain/streamFilters";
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
  const filterButtons = useRef<Partial<Record<StreamFilter, HTMLButtonElement>>>({});

  // Center the chosen heading inside the bar only; scrollIntoView would also scroll the tab pager.
  useEffect(() => {
    const button = filterButtons.current[filter];
    const bar = button?.parentElement;
    if (!button || !bar) return;
    bar.scrollTo?.({ left: button.offsetLeft - (bar.clientWidth - button.offsetWidth) / 2, behavior: "smooth" });
  }, [filter]);

  return (
    <div
      className="flex h-full flex-col"
      data-testid="stream-feed"
    >
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3" style={{ overflowAnchor: "none" }}>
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
      <div role="toolbar" aria-label="Filters" data-swipe-ignore="true" className="pb-safe flex shrink-0 gap-2 overflow-x-auto overscroll-x-contain border-t border-line/60 bg-canvas px-4 py-2.5 scrollbar-none">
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
    </div>
  );
}
