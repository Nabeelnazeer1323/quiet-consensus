/** Mock share of early members per age cohort (shown after picking an age). Backend replaces with live stats. */
export const EARLY_MEMBER_AGE_SHARE: Record<string, number> = { "18–24": 18, "25–31": 42, "32–40": 27, "41+": 13 };

export function cohortFeedback(ageBracket: string): string {
  const share = EARLY_MEMBER_AGE_SHARE[ageBracket];
  return share === undefined ? "" : `You're joining ${share}% of early members in the ${ageBracket} cohort.`;
}

/** Show the baseline prompt after this many Focus cards. */
export const BASELINE_PROMPT_POSITION = 2;
