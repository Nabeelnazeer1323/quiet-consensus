import { DEMOGRAPHICS, XRAY_KEYS, valueDef } from "@/domain/demographics";
import { isSliceVisible } from "@/domain/privacy";
import type { DemographicProfile, DemographicSlice, Question, VoteOption } from "@/types/domain";

/** Facts closer than this to the overall number aren't interesting enough to show. */
export const MIN_TWIST_GAP = 3;

function weightedPct(slices: DemographicSlice[], optionId: string): number | null {
  const n = slices.reduce((s, x) => s + x.sampleSize, 0);
  if (!n) return null;
  return Math.round(slices.reduce((s, x) => s + (x.distribution[optionId] ?? 0) * x.sampleSize, 0) / n);
}

interface Candidate { pct: number; noun: string; gap: number }

/** Compare groups relative to the user, following each key's ladder / opposite / bucket relation. */
function personalCandidates(q: Question, opt: VoteOption, profile: DemographicProfile): Candidate[] {
  const overall = Math.round(q.distribution[opt.id] ?? 0);
  const out: Candidate[] = [];
  const push = (slices: DemographicSlice[], noun: string | undefined) => {
    const pct = weightedPct(slices, opt.id);
    if (pct !== null && noun) out.push({ pct, noun, gap: Math.abs(pct - overall) });
  };
  for (const key of XRAY_KEYS) {
    const mine = profile[key];
    if (mine === undefined) continue;
    const def = DEMOGRAPHICS[key];
    const slices = (q.breakdowns[key] ?? []).filter((s) => isSliceVisible(s) && s.value !== undefined);
    if (def.relation === "ladder" && typeof mine === "number") {
      push(slices.filter((s) => (s.value as number) > mine), def.more);
      push(slices.filter((s) => (s.value as number) < mine), def.less);
    } else if (def.relation === "opposite") {
      push(slices.filter((s) => s.value !== mine), valueDef(key, mine)?.notGroup);
    } else {
      for (const s of slices) if (s.value !== mine) push([s], valueDef(key, s.value)?.group);
    }
  }
  return out;
}

function mainOption(q: Question): VoteOption | undefined {
  return q.options.filter((o) => !o.isEscapeHatch).sort((a, b) => (q.distribution[b.id] ?? 0) - (q.distribution[a.id] ?? 0))[0];
}

/** Profile-free fact: the single most divergent visible slice for an option. */
export function fallbackTwist(q: Question, optionId?: string): string {
  const opt = q.options.find((o) => o.id === optionId && !o.isEscapeHatch) ?? mainOption(q);
  if (!opt) return "";
  const overall = Math.round(q.distribution[opt.id] ?? 0);
  let best: Candidate | null = null;
  for (const key of XRAY_KEYS) {
    for (const s of q.breakdowns[key] ?? []) {
      if (!isSliceVisible(s) || s.value === undefined) continue;
      const pct = Math.round(s.distribution[opt.id] ?? 0);
      const noun = valueDef(key, s.value)?.group;
      if (noun && (!best || Math.abs(pct - overall) > best.gap)) best = { pct, noun, gap: Math.abs(pct - overall) };
    }
  }
  if (best && best.gap >= MIN_TWIST_GAP) return `Among ${best.noun}, ${best.pct}% ${opt.storyPhrase} — vs ${overall}% overall.`;
  return `${overall}% of people ${opt.storyPhrase}.`;
}

/** The analysis fact shown after a vote, personalised to the user's profile when possible. */
export function plotTwistFor(q: Question, optionId: string | undefined, profile: DemographicProfile | undefined): string {
  const opt = q.options.find((o) => o.id === optionId);
  if (!opt || opt.isEscapeHatch || q.isStealthProfile || !profile) return fallbackTwist(q, optionId);
  const best = personalCandidates(q, opt, profile).sort((a, b) => b.gap - a.gap)[0];
  if (!best || best.gap < MIN_TWIST_GAP) return fallbackTwist(q, optionId);
  return `${best.pct}% of ${best.noun} ${opt.storyPhrase} — vs ${Math.round(q.distribution[opt.id] ?? 0)}% overall.`;
}
