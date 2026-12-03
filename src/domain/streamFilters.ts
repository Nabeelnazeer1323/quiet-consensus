import type { Category, Question } from "@/types/domain";

export type StreamFilter = "all" | "trending" | "answered" | Category;

export const CATEGORY_LABELS: Record<Category, string> = {
  profile: "About you",
  work: "Work",
  money: "Money",
  relationships: "Relationships",
  self: "Self",
  ethics: "Ethics",
  life: "Life",
};

export const STREAM_FILTERS: { id: StreamFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "trending", label: "Trending" },
  { id: "answered", label: "Answered" },
  ...(["work", "money", "relationships", "self", "ethics", "life", "profile"] as Category[]).map((c) => ({ id: c, label: `#${CATEGORY_LABELS[c]}` })),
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
      return questions.filter((q) => q.category === filter);
  }
}
