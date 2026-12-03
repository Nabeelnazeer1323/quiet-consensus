export type ViewMode = "focus" | "stream" | "mirror" | "ask";
export const VIEW_ORDER: ViewMode[] = ["focus", "stream", "mirror", "ask"];
export type Mood = "quirk" | "benchmark" | "builder";

export type QuestionType = "binary" | "single_select" | "spectrum_5";
export type Category = "profile" | "work" | "money" | "relationships" | "self" | "ethics" | "life";

/** Negative ↔ positive poles: security Guarded↔Secure, pragmatism Idealist↔Pragmatist, risk Safety-First↔Risk-Tolerant, autonomy Tribe-Aligned↔Self-Directed. */
export type TraitAxis = "security" | "pragmatism" | "risk" | "autonomy";
export const TRAIT_AXES: TraitAxis[] = ["security", "pragmatism", "risk", "autonomy"];

export type DemographicRelation = "ladder" | "opposite" | "bucket";
export type DemographicKey =
  | "age_bracket"
  | "living_situation"
  | "relationship_status"
  | "parental_status"
  | "housing_status"
  | "work_arrangement"
  | "employment_type"
  | "income_relative"
  | "area_type"
  | "social_energy";
export type DemographicValue = string | number;
export type DemographicProfile = Partial<Record<DemographicKey, DemographicValue>>;

export type QuestionLayer = "ideal" | "behavior" | "neutral";
export type CalibrationGuessValue = "rare" | "half" | "most";

export interface VoteOption {
  id: string;
  label: string;
  /** Plural predicate used in generated analysis facts, e.g. "would take a 4-day week". */
  storyPhrase: string;
  /** "Not currently working" / "Doesn't apply to me": counts as answered, never scored. */
  isEscapeHatch?: boolean;
  /** Stealth profile cards: written to the profile under the question's demographicKey. */
  demographicValue?: DemographicValue;
  /** −2…+2 per axis. */
  traitWeights?: Partial<Record<TraitAxis, number>>;
}

/** Percentages by option id; values sum to ~100. */
export type Distribution = Record<string, number>;

export interface DemographicSlice {
  label: string;
  /** The profile value this slice represents (matches DemographicProfile values). */
  value?: DemographicValue;
  sampleSize: number;
  distribution: Distribution;
}

export interface Question {
  id: string;
  slug: string;
  prompt: string;
  type: QuestionType;
  category: Category;
  mood: Mood;
  calibrationEligible: boolean;
  options: VoteOption[];
  spectrumLabels?: { left: string; right: string };
  isStealthProfile?: boolean;
  demographicKey?: DemographicKey;
  layer?: QuestionLayer;
  tensionId?: string;
  tensionTriggerOptionId?: string;
  totalVotes: number;
  perspectiveCount: number;
  distribution: Distribution;
  /** Fallback analysis fact (no profile context). Personalised facts come from plotTwistFor. */
  plotTwist: string;
  breakdowns: Partial<Record<DemographicKey, DemographicSlice[]>>;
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

/** Vote record. Everything except optionId (one-time correction) and calibrationGuess is frozen at tap time. */
export interface VoteResult {
  questionId: string;
  /** Anonymous persona id. */
  userId: string;
  optionId: string;
  votedAt: string;
  createdAt: string;
  demographicSnapshot: DemographicProfile;
  calibrationGuess: CalibrationGuessValue | null;
  dwellMs: number;
  isShadow: boolean;
  /** True once the one-time accidental-tap correction was used. Missing = false. */
  hasChangedVote?: boolean;
}
export type VoteRecord = VoteResult;
