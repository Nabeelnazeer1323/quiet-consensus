import { useEffect, useMemo, useRef, useState } from "react";
import { applyStreamFilter, STREAM_FILTERS, type StreamFilter } from "@/domain/streamFilters";
import { nextStreamDockState, type StreamDockState } from "@/domain/streamDock";
import { Button } from "@/components/ui/button";
import { useVotes } from "@/hooks/useVotes";
import { useAnonymousIdentity } from "@/hooks/useAnonymousIdentity";
import { plotTwistFor } from "@/domain/plotTwist";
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
  const { profile } = useAnonymousIdentity();
  const answered = useMemo(() => new Set(Object.keys(votes)), [votes]);
  const list = applyStreamFilter(questions, filter, answered);
  const filterButtons = useRef<Partial<Record<StreamFilter, HTMLButtonElement>>>({});
  const scroller = useRef<HTMLDivElement>(null);
  const dockState = useRef<StreamDockState>({ position: 0, travel: 0, hidden: false });
  const [dockHidden, setDockHidden] = useState(false);

  // Center the chosen heading inside the bar only; scrollIntoView would also scroll the tab pager.
  useEffect(() => {
    dockState.current = { position: scroller.current?.scrollTop ?? 0, travel: 0, hidden: false };
    setDockHidden(false);
    const button = filterButtons.current[filter];
    const bar = button?.parentElement;
    if (!button || !bar) return;
    bar.scrollTo?.({ left: button.offsetLeft - (bar.clientWidth - button.offsetWidth) / 2, behavior: "smooth" });
  }, [filter]);

  return (
    <div
      className="relative h-full overflow-hidden"
      data-testid="stream-feed"
    >
      <div
        ref={scroller}
        data-testid="stream-scroll"
        className="h-full overflow-y-auto overscroll-contain px-3 pt-3 pb-[calc(6rem+env(safe-area-inset-bottom))]"
        style={{ overflowAnchor: "none" }}
        onScroll={(event) => {
          const el = event.currentTarget;
          const next = nextStreamDockState(dockState.current, el.scrollTop, el.scrollHeight - el.clientHeight);
          dockState.current = next;
          setDockHidden(next.hidden);
        }}
      >
        <div className="flex flex-col gap-2.5">
          {list.map((q) => (
            <StreamCard
              key={q.id}
              question={q}
              votedOptionId={votes[q.id]?.optionId}
              fact={plotTwistFor(q, votes[q.id]?.optionId, profile?.demographics)}
              onVote={(o, dwellMs) => void vote(q.id, o, { dwellMs })}
              onOpenAnalysis={() => onOpenAnalysis(q.id)}
            />
          ))}
          {list.length === 0 && (
            <p className="py-16 text-center text-sm text-fg-muted">
              {filter === "answered" ? "Nothing answered yet — your votes will gather here." : "No questions here yet."}
            </p>
          )}
        </div>
      </div>
      <div
        role="toolbar"
        aria-label="Filters"
        aria-hidden={dockHidden}
        inert={dockHidden}
        data-swipe-ignore="true"
        className={cn(
          "absolute inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-10 flex gap-2 overflow-x-auto overscroll-x-contain rounded-full border border-line/60 bg-canvas/95 p-2 shadow-analysis backdrop-blur-md scrollbar-none transition-[transform,opacity] duration-250 ease-out motion-reduce:transition-none",
          dockHidden ? "pointer-events-none translate-y-[calc(100%+1.5rem+env(safe-area-inset-bottom))] opacity-0" : "translate-y-0 opacity-100",
        )}
      >
        {STREAM_FILTERS.map((f) => (
          <Button
            variant="ghost"
            key={f.id}
            ref={(button) => { if (button) filterButtons.current[f.id] = button; }}
            aria-pressed={filter === f.id}
            onClick={() => onFilterChange(f.id)}
            className={cn(
              "h-11 shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
              filter === f.id ? "border-line-active bg-elevated text-fg hover:bg-elevated hover:text-fg" : "border-line text-fg-secondary hover:text-fg",
            )}
          >
            {f.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
