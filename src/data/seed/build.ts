/** Compact builders for seed questions. Distributions/slices are deterministic (no Math.random). */
import { DEMOGRAPHICS, XRAY_KEYS } from "@/domain/demographics";
import { fallbackTwist } from "@/domain/plotTwist";
import type {
  Category, DemographicKey, DemographicSlice, DemographicValue, Distribution, Mood, Question, QuestionLayer, QuestionType, TraitAxis, VoteOption,
} from "@/types/domain";

type W = Partial<Record<TraitAxis, number>>;
export interface OptSpec { label: string; phrase: string; w?: W; escape?: boolean; value?: DemographicValue }

export const o = (label: string, phrase: string, w?: W): OptSpec => (w ? { label, phrase, w } : { label, phrase });
export const esc = (label: string, phrase: string): OptSpec => ({ label, phrase, escape: true });
export const pv = (label: string, value: DemographicValue, phrase: string): OptSpec => ({ label, phrase, value });
export const NOT_WORKING = esc("Not currently working", "aren't currently working");
export const NA = esc("Doesn't apply to me", "say it doesn't apply to them");

export interface QSpec {
  slug: string;
  prompt: string;
  category: Category;
  dist: number[];
  votes: number;
  opts: OptSpec[];
  type?: QuestionType;
  mood?: Mood;
  calibrationEligible?: boolean;
  demographicKey?: DemographicKey;
  layer?: QuestionLayer;
  tensionId?: string;
  spectrumLabels?: { left: string; right: string };
  trending?: boolean;
}

export function optionId(label: string): string {
  return label.toLowerCase().replace(/[–—]/g, "-").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Round to integers that sum to exactly 100. */
function to100(vals: number[]): number[] {
  const total = vals.reduce((a, b) => a + b, 0) || 1;
  const out = vals.map((x) => Math.max(0, Math.round((x / total) * 100)));
  const diff = 100 - out.reduce((a, b) => a + b, 0);
  const i = out.indexOf(Math.max(...out));
  out[i] = (out[i] ?? 0) + diff;
  return out;
}

function slicesFor(id: string, key: DemographicKey, ids: string[], base: number[], votes: number, focus: number): DemographicSlice[] {
  const def = DEMOGRAPHICS[key];
  const r = rng(hash(`${id}:${key}`));
  const n = def.values.length;
  const trend = (r() * 2 - 1) * 14; // ladder: steady drift across the rungs
  return def.values.map((val, i) => {
    const rank = n > 1 ? (i - (n - 1) / 2) / ((n - 1) / 2) : 0;
    const shift = def.relation === "ladder" ? trend * rank + (r() * 2 - 1) * 3 : (r() * 2 - 1) * 10;
    const f = Math.min(95, Math.max(3, (base[focus] ?? 0) + shift));
    const restBase = 100 - (base[focus] ?? 0) || 1;
    const vals = base.map((b, j) => (j === focus ? f : (b / restBase) * (100 - f)));
    const pct = to100(vals);
    let sampleSize = Math.round(votes * val.share);
    // A few tiny slices so the Rule of 10 lock shows up in X-Ray.
    if (key === "age_bracket" && i === n - 1 && hash(id) % 3 === 0) sampleSize = 3 + (hash(id) % 6);
    return { label: val.label, value: val.value, sampleSize, distribution: Object.fromEntries(ids.map((x, j) => [x, pct[j] ?? 0])) as Distribution };
  });
}

export function buildQuestion(s: QSpec): Question {
  const id = `q-${s.slug}`;
  const options: VoteOption[] = s.opts.map((x) => ({
    id: optionId(x.label),
    label: x.label,
    storyPhrase: x.phrase,
    ...(x.escape ? { isEscapeHatch: true } : {}),
    ...(x.value !== undefined ? { demographicValue: x.value } : {}),
    ...(x.w ? { traitWeights: x.w } : {}),
  }));
  const ids = options.map((x) => x.id);
  const pct = to100(s.dist);
  const distribution = Object.fromEntries(ids.map((x, i) => [x, pct[i] ?? 0]));
  const hasEscape = s.opts.some((x) => x.escape);
  const type: QuestionType = s.type ?? (s.opts.length === 2 && !hasEscape ? "binary" : "single_select");
  const focus = 0;
  const breakdowns = Object.fromEntries(XRAY_KEYS.map((k) => [k, slicesFor(id, k, ids, pct, s.votes, focus)]));
  const q: Question = {
    id,
    slug: s.slug,
    prompt: s.prompt,
    type,
    category: s.category,
    mood: s.mood ?? (s.calibrationEligible ? "benchmark" : "quirk"),
    calibrationEligible: s.calibrationEligible ?? false,
    options,
    totalVotes: s.votes,
    perspectiveCount: Math.round(s.votes * 0.11),
    distribution,
    plotTwist: "",
    breakdowns,
    ...(s.spectrumLabels ? { spectrumLabels: s.spectrumLabels } : {}),
    ...(s.demographicKey ? { isStealthProfile: true, demographicKey: s.demographicKey } : {}),
    ...(s.layer ? { layer: s.layer } : {}),
    ...(s.tensionId ? { tensionId: s.tensionId, tensionTriggerOptionId: "yes" } : {}),
    ...(s.trending ? { trending: true } : {}),
  };
  return { ...q, plotTwist: fallbackTwist(q) };
}
