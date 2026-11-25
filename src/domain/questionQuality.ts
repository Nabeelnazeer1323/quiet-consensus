import type { Question } from "@/types/domain";

export const STUDIO_TEMPLATES = ["Would you rather...", "Have you ever...", "Do you secretly...", "At what age..."] as const;
export type StudioTemplate = (typeof STUDIO_TEMPLATES)[number];

export const PROMPT_MIN = 15;
export const PROMPT_MAX = 140;
export const OPTION_MAX = 40;

/** Loaded phrases and a neutral alternative ("" means just remove it). */
export const LOADED_PHRASES: { phrase: string; neutral: string }[] = [
  { phrase: "don't you agree", neutral: "" },
  { phrase: "obviously", neutral: "" },
  { phrase: "clearly", neutral: "" },
  { phrase: "everyone knows", neutral: "" },
  { phrase: "hate", neutral: "dislike" },
  { phrase: "stupid", neutral: "unusual" },
  { phrase: "disgusting", neutral: "unappealing" },
  { phrase: "terrible", neutral: "difficult" },
];

export interface NeutralityFlag {
  phrase: string;
  neutral: string;
}

export function checkNeutrality(text: string): NeutralityFlag[] {
  const lower = text.toLowerCase();
  return LOADED_PHRASES.filter(({ phrase }) => new RegExp(`\\b${phrase.replace(/'/g, "['’]")}\\b`).test(lower));
}

/** One-tap fix: replace/remove every flagged phrase and tidy whitespace. */
export function neutralize(text: string): string {
  let out = text;
  for (const { phrase, neutral } of checkNeutrality(text)) {
    out = out.replace(new RegExp(`,?\\s*\\b${phrase.replace(/'/g, "['’]")}\\b`, "gi"), neutral ? ` ${neutral}` : "");
  }
  return out.replace(/\s+([?,.!])/g, "$1").replace(/\s{2,}/g, " ").trim();
}

const STOP = new Set(["would", "rather", "have", "ever", "secretly", "what", "your", "you", "with", "that", "this", "than", "from", "they", "them", "about", "does", "when", "into", "been", "were", "will"]);

export function keywords(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 3 && !STOP.has(w)),
  );
}

/** Most similar existing question if it shares >= 2 keywords and >= 40% of the draft's keywords. */
export function findSimilar(text: string, existing: Pick<Question, "id" | "prompt">[]): { id: string; prompt: string } | null {
  const k = keywords(text);
  if (k.size < 2) return null;
  let best: { id: string; prompt: string; score: number } | null = null;
  for (const q of existing) {
    const shared = [...keywords(q.prompt)].filter((w) => k.has(w)).length;
    const score = shared / k.size;
    if (shared >= 2 && score >= 0.4 && (!best || score > best.score)) best = { id: q.id, prompt: q.prompt, score };
  }
  return best && { id: best.id, prompt: best.prompt };
}

export interface StudioDraft {
  template: StudioTemplate | null;
  prompt: string;
  optionA: string;
  optionB: string;
}

/** Blocking errors only; neutrality and duplicates are soft hints. */
export function validateDraft(d: StudioDraft): string[] {
  const errors: string[] = [];
  const p = d.prompt.trim();
  if (!d.template) errors.push("Pick a template.");
  if (p.length < PROMPT_MIN) errors.push(`Question needs at least ${PROMPT_MIN} characters.`);
  if (p.length > PROMPT_MAX) errors.push(`Keep the question under ${PROMPT_MAX} characters.`);
  const a = d.optionA.trim();
  const b = d.optionB.trim();
  if (!a || !b) errors.push("Fill in both answers.");
  else if (a.toLowerCase() === b.toLowerCase()) errors.push("The two answers must differ.");
  if (a.length > OPTION_MAX || b.length > OPTION_MAX) errors.push(`Answers must be under ${OPTION_MAX} characters.`);
  return errors;
}

/** Template starter + default answers for the Mad-Libs fields. */
export function templateStarter(t: StudioTemplate): { prompt: string; optionA: string; optionB: string } {
  switch (t) {
    case "Would you rather...":
      return { prompt: "Would you rather ", optionA: "", optionB: "" };
    case "Have you ever...":
      return { prompt: "Have you ever ", optionA: "Yes", optionB: "No" };
    case "Do you secretly...":
      return { prompt: "Do you secretly ", optionA: "Yes", optionB: "No" };
    case "At what age...":
      return { prompt: "At what age did you ", optionA: "Before 25", optionB: "25 or later" };
  }
}
