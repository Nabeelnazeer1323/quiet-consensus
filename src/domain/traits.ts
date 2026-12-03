import { TRAIT_AXES, type Question, type TraitAxis, type VoteResult } from "@/types/domain";

export const TRAIT_UNLOCK_ANSWERS = 10;
export const NARRATIVE_UNLOCK_ANSWERS = 25;

export const AXIS_POLES: Record<TraitAxis, { neg: string; pos: string }> = {
  security: { neg: "Guarded", pos: "Secure" },
  pragmatism: { neg: "Idealist", pos: "Pragmatist" },
  risk: { neg: "Safety-First", pos: "Risk-Tolerant" },
  autonomy: { neg: "Tribe-Aligned", pos: "Self-Directed" },
};

export type TraitScores = Record<TraitAxis, number>;

/**
 * Sum the chosen options' weights per axis, normalised by the strongest weight each answered
 * question offers on that axis → −100…+100. Escape hatches are ignored.
 */
export function scoreTraits(questions: Question[], votes: Record<string, VoteResult>): TraitScores {
  const sum: TraitScores = { security: 0, pragmatism: 0, risk: 0, autonomy: 0 };
  const denom: TraitScores = { security: 0, pragmatism: 0, risk: 0, autonomy: 0 };
  for (const q of questions) {
    const v = votes[q.id];
    const opt = v && q.options.find((o) => o.id === v.optionId);
    if (!opt || opt.isEscapeHatch) continue;
    for (const axis of TRAIT_AXES) {
      const max = Math.max(0, ...q.options.map((o) => Math.abs(o.traitWeights?.[axis] ?? 0)));
      if (!max) continue;
      sum[axis] += opt.traitWeights?.[axis] ?? 0;
      denom[axis] += max;
    }
  }
  const out = { ...sum };
  for (const axis of TRAIT_AXES) out[axis] = denom[axis] ? Math.max(-100, Math.min(100, Math.round((sum[axis] / denom[axis]) * 100))) : 0;
  return out;
}

const TITLES: Record<TraitAxis, { neg: string; pos: string }> = {
  security: { neg: "The Watchful Guardian", pos: "The Steady Anchor" },
  pragmatism: { neg: "The Quiet Idealist", pos: "The Clear-Eyed Pragmatist" },
  risk: { neg: "The Careful Builder", pos: "The Calculated Leaper" },
  autonomy: { neg: "The Loyal Weaver", pos: "The Independent Compass" },
};

function dominant(scores: TraitScores): TraitAxis {
  return [...TRAIT_AXES].sort((a, b) => Math.abs(scores[b]) - Math.abs(scores[a]))[0]!;
}

export function temperamentTitle(scores: TraitScores): string {
  const axis = dominant(scores);
  if (Math.abs(scores[axis]) < 10) return "The Balanced Observer";
  return scores[axis] >= 0 ? TITLES[axis].pos : TITLES[axis].neg;
}

const LINES: Record<TraitAxis, { neg: string; pos: string; mid: string }> = {
  security: {
    neg: "You keep your guard up. Trust is something people earn slowly with you, and you plan for the version of events where nobody comes to help.",
    pos: "You assume the ground will hold. You expect people to show up, and that expectation lets you lean on others without much fear.",
    mid: "Your trust is conditional rather than fixed — you read each person and situation on its own terms.",
  },
  pragmatism: {
    neg: "Principles carry real weight in your choices, even when they cost you money or comfort.",
    pos: "You weigh outcomes over ideals. When a rule and a result collide, you usually side with what works.",
    mid: "You hold principles, but you're willing to bend them when the stakes are real.",
  },
  risk: {
    neg: "You build buffers before you leap. Stability isn't boring to you — it's the thing that lets you breathe.",
    pos: "Uncertainty doesn't scare you off. You'd rather bet on an upside than lock in a safe floor.",
    mid: "You take risks selectively, usually after the safety net is already in place.",
  },
  autonomy: {
    neg: "The people around you shape your decisions. Belonging and harmony often win over going it alone.",
    pos: "You steer by your own compass, even when the room disagrees.",
    mid: "You listen to your people, but the final call is usually yours.",
  },
};

/** Multi-paragraph read, strongest axis first. */
export function narrative(scores: TraitScores): string[] {
  return [...TRAIT_AXES]
    .sort((a, b) => Math.abs(scores[b]) - Math.abs(scores[a]))
    .map((axis) => (scores[axis] >= 25 ? LINES[axis].pos : scores[axis] <= -25 ? LINES[axis].neg : LINES[axis].mid));
}
