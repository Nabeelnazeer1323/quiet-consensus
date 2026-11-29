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
