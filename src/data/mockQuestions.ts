import type { DemographicSlice, Distribution, Question, VoteOption } from "@/types/domain";

const IDS = ["a", "b", "c", "d"] as const;
const opts = (...labels: string[]): VoteOption[] => labels.map((label, i) => ({ id: IDS[i]!, label }));
const dist = (...pcts: number[]): Distribution => Object.fromEntries(pcts.map((p, i) => [IDS[i]!, p]));
const s = (label: string, sampleSize: number, ...pcts: number[]): DemographicSlice => ({
  label,
  sampleSize,
  distribution: dist(...pcts),
});

export const MOCK_QUESTIONS: Question[] = [
  {
    id: "q-imposter",
    prompt: "In the last month, have you felt like a fraud at work who's about to be found out?",
    topic: "Work", mood: "benchmark", calibrationEligible: true, trending: true,
    options: opts("Yes", "No"), totalVotes: 12480, perspectiveCount: 1420, distribution: dist(71, 29),
    plotTwist: "Plot Twist: People 32–40 report it more often than new grads — 78% vs 64%.",
    breakdowns: {
      age: [s("18–24", 2100, 64, 36), s("25–31", 5400, 70, 30), s("32–40", 3200, 78, 22), s("41+", 1780, 69, 31)],
      industry: [s("Tech", 4100, 76, 24), s("Creative", 2300, 74, 26), s("Finance/Biz", 2600, 66, 34), s("Healthcare", 1500, 61, 39)],
      living: [s("Alone", 3900, 74, 26), s("Roommates", 4200, 70, 30), s("Partner", 3300, 68, 32), s("Family", 1080, 71, 29)],
    },
  },
  {
    id: "q-safety-net",
    prompt: "Could you cover three months of expenses tomorrow if your income stopped?",
    topic: "Money", mood: "benchmark", calibrationEligible: true,
    options: opts("Yes", "No"), totalVotes: 9870, perspectiveCount: 860, distribution: dist(38, 62),
    plotTwist: "Plot Twist: Renters living alone are 1.6x more likely to have the cushion than those with roommates.",
    breakdowns: {
      age: [s("18–24", 1600, 21, 79), s("25–31", 4500, 36, 64), s("32–40", 2700, 49, 51), s("41+", 1070, 55, 45)],
      industry: [s("Tech", 3200, 52, 48), s("Creative", 1800, 24, 76), s("Finance/Biz", 2400, 47, 53), s("Student", 900, 9, 91)],
      living: [s("Alone", 2900, 48, 52), s("Roommates", 3600, 30, 70), s("Partner", 2700, 41, 59), s("Family", 670, 33, 67)],
    },
  },
  {
    id: "q-rehearse-calls",
    prompt: "Do you rehearse phone calls in your head before dialing?",
    topic: "Quirks", mood: "quirk", calibrationEligible: false, trending: true,
    options: opts("Every time", "Sometimes", "Never"), totalVotes: 15230, perspectiveCount: 2100, distribution: dist(41, 44, 15),
    plotTwist: "Plot Twist: People in Healthcare are the least likely to rehearse — only 22% always do.",
    breakdowns: {
      age: [s("18–24", 3800, 55, 37, 8), s("25–31", 6200, 43, 45, 12), s("32–40", 3400, 31, 49, 20), s("41+", 1830, 20, 50, 30)],
      industry: [s("Tech", 4800, 47, 41, 12), s("Creative", 3100, 45, 44, 11), s("Healthcare", 1700, 22, 50, 28), s("Finance/Biz", 2600, 33, 48, 19)],
      living: [s("Alone", 4100, 46, 42, 12), s("Roommates", 5300, 42, 45, 13), s("Partner", 4200, 37, 45, 18), s("Family", 1630, 36, 44, 20)],
    },
  },
  {
    id: "q-behind-peers",
    prompt: "Do you feel behind where your peers are in life right now?",
    topic: "Life", mood: "benchmark", calibrationEligible: true,
    options: opts("Yes", "No"), totalVotes: 11040, perspectiveCount: 1310, distribution: dist(66, 34),
    plotTwist: "Plot Twist: People who feel most 'on track' are also the most likely to say they're unhappy at work.",
    breakdowns: {
      age: [s("18–24", 2200, 61, 39), s("25–31", 5100, 73, 27), s("32–40", 2600, 62, 38), s("41+", 1140, 51, 49)],
      industry: [s("Tech", 3500, 63, 37), s("Creative", 2400, 74, 26), s("Finance/Biz", 2300, 60, 40), s("Other", 6, 50, 50)],
      living: [s("Alone", 3300, 69, 31), s("Roommates", 3900, 71, 29), s("Partner", 2900, 57, 43), s("Family", 940, 68, 32)],
    },
  },
  {
    id: "q-builder-next",
    prompt: "I'm building this solo so we have one honest corner of the internet. What should I build next?",
    topic: "Life", mood: "builder", calibrationEligible: false,
    options: opts("City-by-city filters", "Submit your own questions"), totalVotes: 1840, perspectiveCount: 210, distribution: dist(43, 57),
    plotTwist: "Plot Twist: Founding 100 members lean 2-to-1 toward city filters.",
    builderNote:
      "Thank you for being here this early — every vote on this card goes straight onto my whiteboard. I read every perspective below, and I'll post what I decided right here.",
    breakdowns: {
      age: [s("18–24", 420, 38, 62), s("25–31", 910, 45, 55), s("32–40", 390, 46, 54), s("41+", 8, 50, 50)],
      industry: [s("Tech", 760, 41, 59), s("Creative", 420, 39, 61), s("Finance/Biz", 380, 52, 48)],
    },
  },
  {
    id: "q-faking-happy",
    prompt: "Have you faked being happy in a room full of people this month?",
    topic: "Life", mood: "benchmark", calibrationEligible: true,
    options: opts("Yes", "No"), totalVotes: 10320, perspectiveCount: 1180, distribution: dist(74, 26),
    plotTwist: "Plot Twist: People living with a partner admit it almost as often as people living alone.",
    breakdowns: {
      age: [s("18–24", 2500, 79, 21), s("25–31", 4700, 75, 25), s("32–40", 2200, 70, 30), s("41+", 920, 63, 37)],
      industry: [s("Tech", 3300, 72, 28), s("Creative", 2200, 80, 20), s("Healthcare", 1400, 77, 23)],
      living: [s("Alone", 3100, 76, 24), s("Roommates", 3500, 73, 27), s("Partner", 2900, 74, 26), s("Family", 820, 71, 29)],
    },
  },
  {
    id: "q-ghost-plans",
    prompt: "Have you bailed on plans last-minute just to stay on the couch?",
    topic: "Relationships", mood: "quirk", calibrationEligible: false,
    options: opts("Yes, no regrets", "Yes, felt guilty", "Never"), totalVotes: 13650, perspectiveCount: 1560, distribution: dist(34, 52, 14),
    plotTwist: "Plot Twist: 18–24s feel guilty far more often — 61% vs 40% for 32–40s.",
    breakdowns: {
      age: [s("18–24", 3600, 27, 61, 12), s("25–31", 5900, 33, 53, 14), s("32–40", 3000, 44, 40, 16), s("41+", 1150, 46, 37, 17)],
      industry: [s("Tech", 4200, 39, 49, 12), s("Creative", 2900, 33, 56, 11), s("Healthcare", 1300, 25, 52, 23)],
      living: [s("Alone", 4000, 41, 48, 11), s("Roommates", 4800, 31, 55, 14), s("Partner", 3900, 30, 53, 17), s("Family", 950, 35, 50, 15)],
    },
  },
  {
    id: "q-midnight-friends",
    prompt: "How many people could you call at 3 a.m. in a real emergency?",
    topic: "Relationships", mood: "benchmark", calibrationEligible: false,
    options: opts("None", "1", "2–3", "4+"), totalVotes: 8920, perspectiveCount: 970, distribution: dist(12, 31, 39, 18),
    plotTwist: "Plot Twist: People who moved cities in the last 3 years are 2.4x more likely to say 'None'.",
    breakdowns: {
      age: [s("18–24", 1900, 9, 26, 42, 23), s("25–31", 4100, 13, 32, 38, 17), s("32–40", 2100, 14, 33, 38, 15), s("41+", 820, 11, 34, 37, 18)],
      industry: [s("Tech", 2900, 15, 33, 37, 15), s("Creative", 1800, 11, 29, 40, 20), s("Student", 7, 0, 29, 43, 28)],
      living: [s("Alone", 2700, 18, 34, 34, 14), s("Roommates", 3100, 10, 29, 41, 20), s("Partner", 2400, 9, 32, 41, 18)],
    },
  },
  {
    id: "q-partner-phone",
    prompt: "Would you be comfortable if your partner scrolled through your phone right now?",
    topic: "Relationships", mood: "quirk", calibrationEligible: false,
    options: opts("Totally fine", "Mildly nervous", "Absolutely not"), totalVotes: 11780, perspectiveCount: 1640, distribution: dist(39, 43, 18),
    plotTwist: "Plot Twist: The 'totally fine' crowd grows with age — 52% of 41+ vs 31% of 18–24s.",
    breakdowns: {
      age: [s("18–24", 2800, 31, 47, 22), s("25–31", 5000, 37, 45, 18), s("32–40", 2700, 45, 40, 15), s("41+", 1280, 52, 35, 13)],
      industry: [s("Tech", 3700, 36, 45, 19), s("Creative", 2500, 38, 42, 20), s("Finance/Biz", 2200, 43, 42, 15)],
      living: [s("Alone", 3000, 33, 45, 22), s("Roommates", 3200, 36, 45, 19), s("Partner", 4600, 45, 41, 14)],
    },
  },
  {
    id: "q-shared-fridge",
    prompt: "Have you ever quietly eaten someone else's food from a shared fridge?",
    topic: "Ethics", mood: "quirk", calibrationEligible: true,
    options: opts("Yes", "No"), totalVotes: 14210, perspectiveCount: 1890, distribution: dist(58, 42),
    plotTwist: "Plot Twist: People who say they'd 'never' are 1.9x more likely to have had their own food taken.",
    breakdowns: {
      age: [s("18–24", 3900, 66, 34), s("25–31", 6100, 59, 41), s("32–40", 3000, 51, 49), s("41+", 1210, 44, 56)],
      industry: [s("Tech", 4500, 61, 39), s("Creative", 3000, 63, 37), s("Healthcare", 1600, 49, 51)],
      living: [s("Alone", 3300, 52, 48), s("Roommates", 6200, 64, 36), s("Partner", 3700, 55, 45), s("Family", 1010, 53, 47)],
    },
  },
  {
    id: "q-four-day-week",
    prompt: "Would you take a 20% pay cut for a 4-day workweek?",
    topic: "Work", mood: "quirk", calibrationEligible: false, trending: true,
    options: opts("Yes, instantly", "Maybe", "No"), totalVotes: 16340, perspectiveCount: 2310, distribution: dist(36, 31, 33),
    plotTwist: "Plot Twist: People in their 20s are 2.8x more likely to keep the money than people over 40.",
    breakdowns: {
      age: [s("18–24", 3900, 24, 30, 46), s("25–31", 6600, 33, 32, 35), s("32–40", 3900, 45, 31, 24), s("41+", 1940, 56, 28, 16)],
      industry: [s("Tech", 5300, 42, 30, 28), s("Creative", 3200, 44, 33, 23), s("Finance/Biz", 3100, 26, 30, 44), s("Healthcare", 2000, 39, 34, 27)],
      living: [s("Alone", 4500, 34, 31, 35), s("Roommates", 5200, 29, 32, 39), s("Partner", 5400, 42, 31, 27), s("Family", 1240, 38, 30, 32)],
    },
  },
  {
    id: "q-salary-talk",
    prompt: "Have you ever told a close friend your exact salary?",
    topic: "Money", mood: "benchmark", calibrationEligible: true,
    options: opts("Yes", "No"), totalVotes: 9450, perspectiveCount: 1020, distribution: dist(47, 53),
    plotTwist: "Plot Twist: Tech workers share salaries twice as often as Finance workers.",
    breakdowns: {
      age: [s("18–24", 2000, 55, 45), s("25–31", 4300, 50, 50), s("32–40", 2200, 40, 60), s("41+", 950, 33, 67)],
      industry: [s("Tech", 3100, 61, 39), s("Creative", 1900, 49, 51), s("Finance/Biz", 2300, 30, 70)],
      living: [s("Alone", 2800, 45, 55), s("Roommates", 3300, 52, 48), s("Partner", 3350, 44, 56)],
    },
  },
  {
    id: "q-unread-texts",
    prompt: "Right now, how many unanswered personal texts are sitting on your phone?",
    topic: "Quirks", mood: "quirk", calibrationEligible: false,
    options: opts("0–2", "3–10", "11+"), totalVotes: 12890, perspectiveCount: 1370, distribution: dist(29, 45, 26),
    plotTwist: "Plot Twist: People living alone have the most unread texts, not the busiest ones.",
    breakdowns: {
      age: [s("18–24", 3300, 22, 46, 32), s("25–31", 5500, 27, 46, 27), s("32–40", 2900, 34, 44, 22), s("41+", 1190, 43, 41, 16)],
      industry: [s("Tech", 4200, 25, 46, 29), s("Creative", 2800, 24, 44, 32), s("Healthcare", 1500, 35, 45, 20)],
      living: [s("Alone", 3600, 22, 44, 34), s("Roommates", 4400, 30, 46, 24), s("Partner", 3900, 33, 45, 22), s("Family", 990, 34, 44, 22)],
    },
  },
];
