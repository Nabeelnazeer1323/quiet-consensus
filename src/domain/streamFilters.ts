import type { Question, Topic } from "@/types/domain";

export type StreamFilter = "all" | "trending" | "answered" | Topic;

export const STREAM_FILTERS: { id: StreamFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "trending", label: "Trending" },
  { id: "answered", label: "Answered" },
  { id: "Work", label: "#Work" },
  { id: "Money", label: "#Money" },
  { id: "Relationships", label: "#Relationships" },
  { id: "Quirks", label: "#Quirks" },
  { id: "Ethics", label: "#Ethics" },
  { id: "Life", label: "#Life" },
];

export function applyStreamFilter(questions: Question[], filter: StreamFilter, answered: Set<string>): Question[] {
  switch (filter) {
    case "all":
      return questions;
    case "trending":
      return questions.filter((q) => q.trending);
    case "answered":
      return questions.filter((q) => answered.has(q.id));
    default:
      return questions.filter((q) => q.topic === filter);
  }
}

/** Horizontal swipes move one heading; vertical or short gestures leave the filter unchanged. */
export function streamFilterAfterSwipe(current: StreamFilter, deltaX: number, deltaY: number): StreamFilter {
  const distance = Math.abs(deltaX);
  if (distance <= 50 || distance <= Math.abs(deltaY) * 1.5) return current;
  const index = STREAM_FILTERS.findIndex((filter) => filter.id === current);
  if (index < 0) return current;
  const nextIndex = Math.max(0, Math.min(STREAM_FILTERS.length - 1, index + (deltaX > 0 ? -1 : 1)));
  return STREAM_FILTERS[nextIndex]?.id ?? current;
}
