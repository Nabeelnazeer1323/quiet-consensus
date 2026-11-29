export type ViewMode = "focus" | "stream" | "mirror";
export const VIEW_ORDER: ViewMode[] = ["focus", "stream", "mirror"];
export type Mood = "quirk" | "benchmark" | "builder";
export type Topic = "Work" | "Money" | "Relationships" | "Quirks" | "Ethics" | "Life";
export type DemographicDimension = "age" | "industry" | "city" | "living";

export const AGE_BRACKETS = ["18–24", "25–31", "32–40", "41+"] as const;
export const FIELDS = ["Tech", "Creative", "Finance/Biz", "Healthcare", "Student", "Other"] as const;

export interface VoteOption {
  id: string;
  label: string;
}

/** Percentages by option id; values sum to ~100. */
export type Distribution = Record<string, number>;

export interface DemographicSlice {
  label: string;
  sampleSize: number;
  distribution: Distribution;
}

export interface Question {
  id: string;
  prompt: string;
  topic: Topic;
  mood: Mood;
  calibrationEligible: boolean;
  options: VoteOption[];
  totalVotes: number;
  perspectiveCount: number;
  distribution: Distribution;
  plotTwist: string;
  breakdowns: Partial<Record<DemographicDimension, DemographicSlice[]>>;
  trending?: boolean;
  /** Builder cards only: pinned note at the top of Perspectives. */
  builderNote?: string;
}

export type CommentBadge = "founding-100" | "builder";

export interface PerspectiveComment {
  id: string;
  questionId: string;
  optionId: string;
  authorHandle: string;
  ageBracket?: string;
  field?: string;
  badge?: CommentBadge;
  text: string;
  resonance: number;
  createdAt: string;
}

export interface VoteResult {
  questionId: string;
  optionId: string;
  votedAt: string;
  /** True once the one-time accidental-tap correction was used. Missing = false. */
  hasChangedVote?: boolean;
}
