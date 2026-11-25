import type { PerspectiveComment } from "@/types/domain";

type Row = [questionId: string, optionId: string, handle: string, age: string | undefined, field: string | undefined, text: string, resonance: number, badge?: PerspectiveComment["badge"]];

const rows: Row[] = [
  ["q-imposter", "a", "quiet-cedar-42", "25–31", "Tech", "Every sprint review I brace for someone to ask a question I can't answer. Nobody ever does.", 214, "founding-100"],
  ["q-imposter", "a", "amber-harbor-19", "32–40", "Creative", "Ten years in and it got worse, not better. The bar keeps moving with you.", 167],
  ["q-imposter", "b", "steady-falcon-07", "41+", "Healthcare", "When people's lives are on the line you don't have time to doubt — you either know or you ask.", 88],
  ["q-imposter", "a", "misty-brook-63", "18–24", "Student", "Reading these makes me feel weirdly better.", 131],
  ["q-imposter", "b", "calm-otter-28", "25–31", "Finance/Biz", "I felt it at my first job. Then I saw how everyone else was also winging it.", 74],

  ["q-safety-net", "b", "soft-meadow-11", "25–31", "Creative", "Freelance income means my 'three months' is a moving target. Some years yes, this year no.", 152],
  ["q-safety-net", "a", "brisk-summit-90", "32–40", "Tech", "Took me until 34. Being laid off once was the motivation.", 119, "founding-100"],
  ["q-safety-net", "b", "golden-heron-35", "18–24", "Student", "Rent takes 55% of what I make. The math just doesn't work yet.", 201],
  ["q-safety-net", "a", "humble-willow-04", "25–31", "Finance/Biz", "I automate it on payday so I never see the money. Boring, works.", 96],

  ["q-rehearse-calls", "a", "lucid-pebble-58", "25–31", "Tech", "I rehearse even ordering pizza. I've accepted it.", 288],
  ["q-rehearse-calls", "b", "rustic-ember-21", "32–40", "Finance/Biz", "Only the ones where I need something. Asking for a refund is a whole production.", 140],
  ["q-rehearse-calls", "c", "sunny-dune-77", "41+", "Healthcare", "I make 40 calls a day for work. The fear burned off around year two.", 112],
  ["q-rehearse-calls", "a", "velvet-fern-13", "18–24", "Creative", "I write bullet points. Then I get voicemail and panic anyway.", 233],
  ["q-rehearse-calls", "b", "hazy-canyon-46", "25–31", "Other", "Texting first, 'can I call you?' — that's my compromise.", 64],

  ["q-behind-peers", "a", "olive-sparrow-82", "25–31", "Creative", "Everyone posts engagements and promotions. Nobody posts 'still figuring it out.'", 245],
  ["q-behind-peers", "b", "clear-maple-30", "32–40", "Tech", "I stopped comparing when I realized I didn't actually want what they had.", 133, "founding-100"],
  ["q-behind-peers", "a", "tidal-birch-55", "18–24", "Student", "Behind on what timeline though? I never agreed to the timeline.", 178],
  ["q-behind-peers", "b", "patient-glacier-09", "41+", "Other", "From the other side of 40: the race thins out and everyone ends up somewhere fine.", 191],

  ["q-builder-next", "a", "the-builder", undefined, undefined, "Leaning toward city filters first, but I'll ship whichever this card picks — honestly.", 102, "builder"],
  ["q-builder-next", "b", "nimble-comet-66", "25–31", "Tech", "Let us submit questions. The ones I want to ask are too specific for anyone else to think of.", 87, "founding-100"],
  ["q-builder-next", "a", "frosted-atlas-24", "32–40", "Finance/Biz", "I want to know if my city is weird or if I'm weird. Filters please.", 61],
  ["q-builder-next", "b", "woven-island-71", "18–24", "Creative", "User questions would keep it fresh. Just keep them moderated.", 49],

  ["q-faking-happy", "a", "crimson-valley-38", "25–31", "Creative", "Smiled through my own birthday dinner. Went home and slept 11 hours.", 266],
  ["q-faking-happy", "a", "mellow-garden-15", "32–40", "Tech", "Work offsites are basically a performance with catering.", 158],
  ["q-faking-happy", "b", "still-thistle-92", "41+", "Healthcare", "I just leave now. Took me decades to learn that was allowed.", 121],
  ["q-faking-happy", "a", "bright-orchard-27", "18–24", "Student", "Being 'the fun one' in a friend group is a job nobody pays you for.", 207],

  ["q-ghost-plans", "b", "gentle-prairie-50", "25–31", "Tech", "I cancel, feel guilty, then feel guilty about feeling relieved. Full loop.", 199],
  ["q-ghost-plans", "a", "lunar-beacon-03", "32–40", "Creative", "My couch has never once asked me to split a bill. No regrets.", 172],
  ["q-ghost-plans", "c", "silver-quarry-68", "41+", "Healthcare", "I keep plans because I know how it feels to be the one canceled on.", 95],
  ["q-ghost-plans", "b", "hidden-heron-44", "18–24", "Student", "I'm always secretly hoping they cancel first.", 241, "founding-100"],

  ["q-midnight-friends", "b", "wandering-river-12", "25–31", "Tech", "Moved cities for work. My one is my sister, three time zones away.", 183],
  ["q-midnight-friends", "c", "steady-lantern-87", "32–40", "Finance/Biz", "Two college friends. We don't talk weekly but we'd show up.", 129],
  ["q-midnight-friends", "a", "quiet-valley-33", "25–31", "Creative", "Answering 'none' honestly felt bad, but the comments are making me feel less alone.", 214],
  ["q-midnight-friends", "d", "sunny-cedar-61", "18–24", "Student", "Roommates count right? Because there are five of us.", 77],

  ["q-partner-phone", "b", "amber-dune-22", "25–31", "Tech", "Nothing to hide, but my search history is a crime scene of random questions.", 236],
  ["q-partner-phone", "a", "calm-harbor-75", "32–40", "Finance/Biz", "We swap phones to take photos all the time. It's a non-issue.", 98],
  ["q-partner-phone", "c", "misty-falcon-40", "18–24", "Creative", "It's not about hiding, it's about it being mine.", 164, "founding-100"],
  ["q-partner-phone", "b", "golden-meadow-06", "41+", "Other", "Group chats. Other people's secrets live there.", 143],

  ["q-shared-fridge", "a", "brisk-pebble-49", "18–24", "Student", "One spoonful of hummus is not theft. It's a tax.", 251],
  ["q-shared-fridge", "b", "humble-birch-17", "32–40", "Healthcare", "Night shifts. Someone ate my only meal once. Never again for anyone.", 176],
  ["q-shared-fridge", "a", "velvet-otter-84", "25–31", "Tech", "I replace it the next day. Usually.", 133],
  ["q-shared-fridge", "b", "rustic-garden-29", "25–31", "Creative", "I label everything with passive-aggressive notes so I can't be a hypocrite.", 92],

  ["q-four-day-week", "a", "clear-comet-52", "32–40", "Tech", "Time became more valuable than money the year my dad got sick.", 302, "founding-100"],
  ["q-four-day-week", "c", "olive-summit-36", "25–31", "Finance/Biz", "Student loans don't care about my work-life balance.", 211],
  ["q-four-day-week", "b", "tidal-sparrow-91", "25–31", "Creative", "Depends if it's actually four days or five days of work squeezed into four.", 187],
  ["q-four-day-week", "c", "lucid-island-08", "18–24", "Student", "Ask me again once I've paid off anything at all.", 120],
  ["q-four-day-week", "a", "patient-willow-64", "41+", "Healthcare", "Did it two years ago. Never going back.", 165],

  ["q-salary-talk", "a", "frosted-glacier-14", "25–31", "Tech", "Sharing got me a 22% raise once I knew what my peer made.", 229],
  ["q-salary-talk", "b", "nimble-brook-59", "32–40", "Finance/Biz", "It changes friendships. I've watched it happen.", 137],
  ["q-salary-talk", "a", "woven-ember-26", "18–24", "Creative", "My friends and I keep a shared spreadsheet. Highly recommend.", 154],
  ["q-salary-talk", "b", "crimson-maple-73", "41+", "Other", "Not secrecy — just never came up in a way that felt natural.", 66],

  ["q-unread-texts", "c", "hazy-otter-18", "25–31", "Creative", "47. Every one of them a tiny weight. Answering none of them.", 248],
  ["q-unread-texts", "a", "bright-fern-81", "32–40", "Healthcare", "Inbox zero for texts is my one form of control.", 101],
  ["q-unread-texts", "b", "mellow-canyon-37", "18–24", "Student", "I read them in my head and forget I didn't reply.", 222, "founding-100"],
  ["q-unread-texts", "c", "still-beacon-02", "25–31", "Tech", "The longer I wait the bigger the reply has to be. Vicious cycle.", 176],
];

export const MOCK_COMMENTS: PerspectiveComment[] = rows.map(([questionId, optionId, authorHandle, ageBracket, field, text, resonance, badge], i) => ({
  id: `c-${i + 1}`,
  questionId,
  optionId,
  authorHandle,
  ...(ageBracket ? { ageBracket } : {}),
  ...(field ? { field } : {}),
  ...(badge ? { badge } : {}),
  text,
  resonance,
  createdAt: new Date(Date.UTC(2026, 10, 1 + (i % 20))).toISOString(),
}));
