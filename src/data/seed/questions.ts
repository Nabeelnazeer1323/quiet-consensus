import { NA, NOT_WORKING, o, pv, type QSpec } from "./build";

const yes = (phrase: string, w?: Parameters<typeof o>[2]) => o("Yes", phrase, w);
const no = (phrase: string, w?: Parameters<typeof o>[2]) => o("No", phrase, w);

/** Group A — Stealth Profile cards. */
export const STEALTH: QSpec[] = [
  { slug: "age-bracket", prompt: "Which age bracket are you currently in?", category: "profile", demographicKey: "age_bracket", votes: 14200, dist: [20, 34, 25, 15, 6],
    opts: [pv("18–24", 1, "are 18–24"), pv("25–31", 2, "are 25–31"), pv("32–40", 3, "are 32–40"), pv("41–55", 4, "are 41–55"), pv("56+", 5, "are 56 or older")] },
  { slug: "living-space", prompt: "Who shares your living space right now?", category: "profile", demographicKey: "living_situation", votes: 13100, dist: [27, 33, 24, 16],
    opts: [pv("I live alone", "alone", "live alone"), pv("Partner", "partner", "live with a partner"), pv("Roommates", "roommates", "live with roommates"), pv("Family or parents", "family", "live with family")] },
  { slug: "relationship-status", prompt: "What is your current relationship status?", category: "profile", demographicKey: "relationship_status", votes: 12800, dist: [36, 17, 41, 6],
    opts: [pv("Single", "single", "are single"), pv("Dating", "dating", "are dating"), pv("Long-term partner or married", "partnered", "are in a long-term relationship"), pv("It's complicated", "complicated", "say it's complicated")] },
  { slug: "parental-status", prompt: "Are you raising children right now?", category: "profile", demographicKey: "parental_status", votes: 11900, dist: [24, 38, 30, 8],
    opts: [pv("Yes", "yes", "are raising kids"), pv("No, not yet", "not_yet", "want kids later"), pv("No, and I don't plan to", "no_plan", "don't plan to have kids"), pv("My kids are grown", "grown", "have grown kids")] },
  { slug: "housing-status", prompt: "What best describes your housing situation right now?", category: "profile", demographicKey: "housing_status", votes: 12300, dist: [48, 27, 8, 17],
    opts: [pv("Renting", "renting", "rent"), pv("Own with a mortgage", "mortgage", "pay a mortgage"), pv("Own outright", "own", "own their home outright"), pv("Living with family", "family", "live with family")] },
  { slug: "work-arrangement", prompt: "Where do you do most of your work right now?", category: "profile", demographicKey: "work_arrangement", votes: 12600, dist: [24, 31, 31, 14],
    opts: [pv("Fully remote", "remote", "work fully remote"), pv("Hybrid", "hybrid", "work hybrid"), pv("Fully on-site", "onsite", "work on-site"), NOT_WORKING] },
  { slug: "employment-type", prompt: "How do you currently earn your primary income?", category: "profile", demographicKey: "employment_type", votes: 11700, dist: [55, 16, 9, 12, 8],
    opts: [pv("Salaried employee", "salaried", "are salaried"), pv("Freelance or contract", "freelance", "freelance"), pv("Founder or business owner", "founder", "run a business"), pv("Student", "student", "are students"), pv("Between jobs or retired", "between", "are between jobs or retired")] },
  { slug: "income-relative", prompt: "Compared to the average adult in your city, where does your personal income sit?", category: "profile", demographicKey: "income_relative", votes: 10900, dist: [14, 22, 30, 25, 9],
    opts: [pv("Well below average", 1, "earn well below average"), pv("Slightly below", 2, "earn slightly below average"), pv("Roughly average", 3, "earn roughly average"), pv("Above average", 4, "earn above average"), pv("Top tier", 5, "are top earners")] },
  { slug: "area-type", prompt: "What kind of area do you live in?", category: "profile", demographicKey: "area_type", votes: 11400, dist: [42, 26, 22, 10],
    opts: [pv("Major city", 1, "live in a major city"), pv("Mid-size city", 2, "live in a mid-size city"), pv("Suburb", 3, "live in the suburbs"), pv("Small town or rural", 4, "live in a small town")] },
  { slug: "social-energy", prompt: "After a full week of socializing, how do you recharge best?", category: "profile", demographicKey: "social_energy", votes: 13600, dist: [38, 46, 16],
    opts: [pv("Time completely alone", "alone", "recharge alone"), pv("A mix of both", "mix", "like a mix"), pv("Being around more people", "people", "recharge around people")] },
];

/** Group B — Principle vs. Behavior tension pairs (ideals first, then behaviors, so pairs sit far apart). */
export const TENSION_IDEALS: QSpec[] = [
  { slug: "tell-friend-partner", prompt: "Should you tell a close friend if you think their partner is wrong for them, unprompted?", category: "relationships", layer: "ideal", tensionId: "honesty_conflict", votes: 9800, dist: [44, 56], trending: true,
    opts: [yes("would speak up unprompted", { pragmatism: -1, autonomy: 2 }), no("would keep it to themselves", { pragmatism: 1, autonomy: -1 })] },
  { slug: "four-day-pay-cut", prompt: "Would you take a 20% pay cut for a guaranteed 4-day workweek?", category: "work", layer: "ideal", tensionId: "work_boundaries", votes: 15400, dist: [41, 47, 12], trending: true,
    opts: [yes("would take the pay cut", { risk: 1, autonomy: 2 }), no("would rather keep the pay", { risk: -1, autonomy: -1 }), NOT_WORKING] },
  { slug: "owe-rejection", prompt: "After three dates, does someone owe you a direct rejection instead of silence?", category: "relationships", layer: "ideal", tensionId: "direct_closure", votes: 11200, dist: [78, 22],
    opts: [yes("think a direct no is owed", { pragmatism: -1, security: 1 }), no("think silence is fair", { pragmatism: 1 })] },
  { slug: "phones-private", prompt: "Should long-term partners keep their phones completely private from each other?", category: "relationships", layer: "ideal", tensionId: "partner_privacy", votes: 10400, dist: [57, 43],
    opts: [yes("think phones should stay private", { security: 2 }), no("think partners should share", { security: -1 })] },
  { slug: "turn-down-raise", prompt: "Would you turn down a 30% raise to avoid working for a company whose ethics you dislike?", category: "ethics", layer: "ideal", tensionId: "workplace_ethics", votes: 9300, dist: [46, 54],
    opts: [yes("would turn the raise down", { pragmatism: -2 }), no("would take the raise", { pragmatism: 2 })] },
  { slug: "save-over-enjoy", prompt: "Should people prioritize saving for the future over enjoying their money today?", category: "money", layer: "ideal", tensionId: "financial_discipline", votes: 10100, dist: [63, 37],
    opts: [yes("put saving first", { risk: -2, pragmatism: 1 }), no("put enjoying now first", { risk: 1 })] },
];

export const TENSION_BEHAVIORS: QSpec[] = [
  { slug: "held-back-opinion", prompt: "Have you held back a major honest opinion from someone close in the past year just to keep the peace?", category: "relationships", layer: "behavior", tensionId: "honesty_conflict", votes: 9600, dist: [74, 26],
    opts: [yes("have held back to keep the peace", { autonomy: -2, pragmatism: 1 }), no("said it anyway", { autonomy: 1 })] },
  { slug: "vacation-messages", prompt: "Did you check work messages during your last vacation or time off?", category: "work", layer: "behavior", tensionId: "work_boundaries", votes: 13800, dist: [62, 28, 10],
    opts: [yes("checked work on vacation", { autonomy: -1, risk: -1 }), no("fully switched off", { autonomy: 1 }), NOT_WORKING] },
  { slug: "stopped-replying", prompt: "Have you ever ended a dating connection by simply stopping all replies?", category: "relationships", layer: "behavior", tensionId: "direct_closure", votes: 10800, dist: [53, 35, 12],
    opts: [yes("have ghosted someone", { pragmatism: 1, security: -1 }), no("have never ghosted", { security: 1 }), NA] },
  { slug: "checked-partner-phone", prompt: "Have you ever checked a partner's phone or messages without them knowing?", category: "relationships", layer: "behavior", tensionId: "partner_privacy", votes: 9900, dist: [34, 54, 12],
    opts: [yes("have secretly checked a partner's phone", { security: -2 }), no("never have", { security: 1 }), NA] },
  { slug: "quiet-about-unfair", prompt: "Have you stayed quiet about something unfair at work because speaking up risked your paycheck?", category: "work", layer: "behavior", tensionId: "workplace_ethics", votes: 9100, dist: [61, 27, 12],
    opts: [yes("stayed quiet to protect their paycheck", { pragmatism: 1, autonomy: -1 }), no("spoke up anyway", { pragmatism: -1, autonomy: 1 }), NA] },
  { slug: "mood-purchase", prompt: "Have you bought something you didn't need purely to improve your mood in the past 30 days?", category: "money", layer: "behavior", tensionId: "financial_discipline", votes: 12400, dist: [68, 32],
    opts: [yes("bought something just for the mood boost", { risk: 1, pragmatism: -1 }), no("didn't", { pragmatism: 1 })] },
];

/** Group C — Silent shame & calibration benchmarks. */
export const CALIBRATION: QSpec[] = [
  { slug: "felt-unqualified", prompt: "Have you felt genuinely unqualified for your job at any point in the past year?", category: "work", calibrationEligible: true, votes: 14800, dist: [66, 24, 10], trending: true,
    opts: [yes("have felt unqualified", { security: -1 }), no("haven't felt it", { security: 1 }), NOT_WORKING] },
  { slug: "cried-work-stress", prompt: "Have you cried because of work stress in the past 12 months?", category: "work", calibrationEligible: true, votes: 12100, dist: [52, 38, 10],
    opts: [yes("have cried over work", { security: -1 }), no("haven't", { security: 1 }), NOT_WORKING] },
  { slug: "lonelier-than-five", prompt: "Do you feel lonelier today than you did five years ago?", category: "self", calibrationEligible: true, votes: 13300, dist: [58, 24, 18],
    opts: [yes("feel lonelier than five years ago", { security: -1 }), no("feel less lonely", { security: 1 }), o("About the same", "feel about the same", { security: 0 })] },
  { slug: "stayed-fear-alone", prompt: "Have you ever stayed in a relationship longer than you wanted purely because you feared being alone?", category: "relationships", calibrationEligible: true, votes: 11000, dist: [59, 31, 10],
    opts: [yes("stayed out of fear of being alone", { security: -2, autonomy: -1 }), no("never stayed for that", { security: 1, autonomy: 1 }), NA] },
  { slug: "compare-progress", prompt: "Do you regularly compare your life progress against people your exact age?", category: "self", calibrationEligible: true, votes: 13900, dist: [76, 24],
    opts: [yes("compare themselves to peers", { autonomy: -1, security: -1 }), no("don't compare", { autonomy: 1 })] },
  { slug: "lied-busy", prompt: "Have you lied about being \"busy\" in the past month when you simply had no energy to see someone?", category: "self", calibrationEligible: true, votes: 12700, dist: [71, 29],
    opts: [yes("have faked being busy", { pragmatism: 1 }), no("haven't", { pragmatism: -1 })] },
  { slug: "hidden-money-worry", prompt: "Do you currently have a financial worry you haven't told your closest friend or partner?", category: "money", calibrationEligible: true, votes: 10600, dist: [62, 38],
    opts: [yes("carry a money worry they haven't shared", { security: -1 }), no("have shared it", { security: 1 })] },
  { slug: "looked-up-ex", prompt: "Have you looked up an ex's profile online in the past 6 months?", category: "relationships", calibrationEligible: true, votes: 11800, dist: [58, 32, 10],
    opts: [yes("have looked up an ex", { security: -1 }), no("haven't", { security: 1 }), NA] },
  { slug: "pretending-adult", prompt: "Do you still feel like you are pretending to be a real adult?", category: "self", calibrationEligible: true, votes: 13500, dist: [69, 31],
    opts: [yes("still feel like they're pretending", { security: -1 }), no("feel like a real adult", { security: 1 })] },
  { slug: "relieved-cancel", prompt: "Did you feel quietly relieved the last time someone canceled plans with you?", category: "self", calibrationEligible: true, votes: 12900, dist: [79, 21],
    opts: [yes("felt relieved", { autonomy: 1 }), no("were disappointed", { autonomy: -1 })] },
];

/** Group D — Security, trust & attachment. */
export const SECURITY: QSpec[] = [
  { slug: "two-am-call", prompt: "How many people outside your immediate family could you call at 2 AM in an emergency?", category: "relationships", votes: 11600, dist: [12, 24, 41, 23],
    opts: [o("0", "have no one to call", { security: -2 }), o("1", "have exactly one person", { security: -1 }), o("2–3", "have two or three people", { security: 1 }), o("4+", "have four or more people", { security: 2 })] },
  { slug: "slow-reply", prompt: "When a close friend takes 24 hours to reply to a message, what is your first gut assumption?", category: "relationships", votes: 12200, dist: [61, 18, 21],
    opts: [o("They're busy", "assume they're busy", { security: 2 }), o("They forgot", "assume they forgot", { security: 0 }), o("They're annoyed with me", "assume they're annoyed", { security: -2 })] },
  { slug: "trust-earned-back", prompt: "Once someone breaks your trust, how easily can they earn it back?", category: "relationships", type: "spectrum_5", spectrumLabels: { left: "Never", right: "Easily" }, votes: 10700, dist: [21, 34, 27, 13, 5],
    opts: [o("1", "would never trust again", { security: -2 }), o("2", "would find it very hard", { security: -1 }), o("3", "would take it case by case", { security: 0 }), o("4", "would forgive fairly easily", { security: 1 }), o("5", "would forgive easily", { security: 2 })] },
  { slug: "ask-for-money", prompt: "If you hit a sudden crisis tomorrow, how comfortable would you feel asking people close to you for money?", category: "money", votes: 10300, dist: [19, 52, 29],
    opts: [o("Comfortable", "would ask comfortably", { security: 2, autonomy: -1 }), o("Only as a last resort", "would ask only as a last resort", { security: 0 }), o("I wouldn't ask", "wouldn't ask at all", { security: -1, autonomy: 1 })] },
  { slug: "strangers-self", prompt: "Do you believe most strangers are fundamentally looking out for themselves?", category: "self", votes: 11500, dist: [64, 36],
    opts: [yes("think strangers look out for themselves", { security: -1, pragmatism: 1 }), no("think strangers mean well", { security: 1 })] },
  { slug: "closer-fear", prompt: "In a close relationship, which fear hits closer to home?", category: "relationships", votes: 10900, dist: [38, 44, 18],
    opts: [o("Losing my independence", "fear losing their independence", { autonomy: 2 }), o("Being abandoned", "fear being abandoned", { security: -2 }), o("Neither", "fear neither", { security: 1 })] },
];

/** Group E — Risk, money & life direction. */
export const RISK: QSpec[] = [
  { slug: "savings-runway", prompt: "If your income stopped today, how long could your savings cover basic living costs?", category: "money", votes: 13700, dist: [24, 29, 18, 15, 14],
    opts: [o("Under 1 month", "have under a month saved", { security: -2, risk: 1 }), o("1–3 months", "have one to three months saved", { security: -1 }), o("4–6 months", "have four to six months saved", { security: 0 }), o("6–12 months", "have six to twelve months saved", { security: 1, risk: -1 }), o("Over a year", "have over a year saved", { security: 2, risk: -1 })] },
  { slug: "career-setup", prompt: "Which career setup would you choose right now?", category: "work", votes: 12500, dist: [46, 23, 31],
    opts: [o("Steady, predictable pay", "would pick steady pay", { risk: -2 }), o("Lower base with big upside", "would bet on the upside", { risk: 2 }), o("Less pay for total schedule freedom", "would trade pay for freedom", { risk: 1, autonomy: 2 })] },
  { slug: "left-without-backup", prompt: "Have you ever left a stable job, degree, or city without a guaranteed backup plan?", category: "life", votes: 11300, dist: [39, 61],
    opts: [yes("have leapt without a backup plan", { risk: 2, autonomy: 1 }), no("always had a plan B", { risk: -1 })] },
  { slug: "optimizing-for", prompt: "What are you primarily optimizing your life for right now?", category: "life", votes: 12800, dist: [31, 14, 21, 13, 21],
    opts: [o("Financial security", "are optimizing for financial security", { risk: -2 }), o("Free time", "are optimizing for free time", { autonomy: 1 }), o("Career growth", "are optimizing for career growth", { risk: 1 }), o("Relationships", "are optimizing for relationships", { autonomy: -1 }), o("Health and calm", "are optimizing for health and calm", { risk: -1 })] },
  { slug: "secure-age", prompt: "At what age did you—or do you expect to—feel financially secure?", category: "money", votes: 10500, dist: [11, 34, 26, 12, 17],
    opts: [o("Under 30", "expect security before 30", { security: 2 }), o("30–39", "expect security in their 30s", { security: 1 }), o("40–49", "expect security in their 40s", { security: 0 }), o("50+", "expect security after 50", { security: -1 }), o("Never", "never expect to feel secure", { security: -2 })] },
  { slug: "know-death-date", prompt: "If you could know the exact date you will die, would you look?", category: "life", votes: 16200, dist: [36, 64], trending: true,
    opts: [yes("would look", { risk: 1, pragmatism: 1 }), no("would rather not know", { risk: -1 })] },
];

/** Group F — Moral compass & autonomy. */
export const MORAL: QSpec[] = [
  { slug: "cashier-twenty", prompt: "A cashier at a major supermarket chain forgets to scan a $20 item. What do you do?", category: "ethics", votes: 15100, dist: [58, 42], trending: true,
    opts: [o("Point it out", "would point it out", { pragmatism: -2 }), o("Say nothing and leave", "would say nothing", { pragmatism: 2 })] },
  { slug: "friend-cheating", prompt: "If you discovered a close friend was cheating on their partner, what would you do?", category: "ethics", votes: 12600, dist: [18, 51, 31],
    opts: [o("Tell their partner", "would tell the partner", { autonomy: 2, pragmatism: -1 }), o("Confront my friend only", "would confront the friend", { autonomy: 1 }), o("Stay out of it", "would stay out of it", { pragmatism: 1, autonomy: -1 })] },
  { slug: "family-approval", prompt: "How much does your family's approval still shape your major life choices?", category: "self", type: "spectrum_5", spectrumLabels: { left: "Not at all", right: "Heavily" }, votes: 11100, dist: [17, 24, 28, 20, 11],
    opts: [o("1", "aren't shaped by family approval", { autonomy: 2 }), o("2", "are barely shaped by it", { autonomy: 1 }), o("3", "are somewhat shaped by it", { autonomy: 0 }), o("4", "are strongly shaped by it", { autonomy: -1 }), o("5", "are heavily shaped by it", { autonomy: -2 })] },
  { slug: "room-agrees", prompt: "When everyone in a room agrees on something you think is wrong, what do you usually do?", category: "ethics", votes: 12000, dist: [22, 47, 31],
    opts: [o("Speak up right away", "speak up right away", { autonomy: 2 }), o("Bring it up privately later", "bring it up privately", { autonomy: 0, pragmatism: 1 }), o("Stay quiet", "stay quiet", { autonomy: -2 })] },
  { slug: "respected-or-liked", prompt: "Which matters more to you?", category: "self", votes: 13400, dist: [67, 33],
    opts: [o("Being respected by people you admire", "would rather be respected", { autonomy: 1 }), o("Being liked by everyone around you", "would rather be liked", { autonomy: -2 })] },
  { slug: "restart-at-18", prompt: "If you could restart life at age 18 with none of your current memories, would you take the deal?", category: "life", votes: 14600, dist: [32, 68],
    opts: [yes("would restart at 18", { risk: 2 }), no("would keep their life", { risk: -1 })] },
];
