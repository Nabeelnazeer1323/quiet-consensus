# Question Metadata, Stealth Profiling, Tension Pairs and 50 Seed Questions

## How the document's terms map to this app

| Document says | In this app today | Plan |
| --- | --- | --- |
| `You` tab / `You` mirror | **Mirror** tab (`LifeMirrorPanel`) | Keep the name Mirror; all "You" features land there |
| "Personalize Your Mirror" form | `BaselinePromptCard` (age + field pills inside Focus) and the Age/Field pills in Settings | Remove both; replaced by Stealth Profile cards and a "Your Context" list in Settings |
| Plot Twist | `plotTwist` string per question, shown as the analysis fact (label already removed) | Becomes generated from story phrases + slices; the "Plot Twist" label stays hidden |
| `submitVote` | `voteService.castVote` | Keep the name `castVote`, extend what it saves |
| `VoteRecord` / `userId` | `VoteResult` / anonymous `profileId` | Extend `VoteResult` into the new shape; `userId` = profileId |
| `category` | `topic` (Work, Money, Relationships, Quirks, Ethics, Life) | Rename to `category` with the doc's 7 values; Stream topic dock follows the new list |
| Perspectives `vaul` drawer | `AnalysisDrawer` (Perspectives + X-Ray) | No change |
| Calibration micro-challenge, cooldown 6 | Already exists (`calibration.ts`, cooldown 6) but only for 2-option cards | Allow escape-hatch cards; exclude the escape option from percentages |
| Demographic keys (age_bracket, income_relative…) | Profile stores only `ageBracket` + `field`; X-Ray slices are Age / Industry / City / Living | Profile and X-Ray move to the 10 new keys |
| Builder card (`mood: builder`) | Pinned at position #5 | Not in the 50; dropped unless you want to keep one |

## Phases (each ends with tests + full suite + browser check)

1. **Types and vote record.** New `QuestionType`, `TraitAxis`, `DemographicKey` (with ladder/opposite/bucket relation map), option `storyPhrase` / `isEscapeHatch` / `demographicValue` / `traitWeights`, question `slug` / `category` / `spectrumLabels` / stealth / tension fields. Vote record gains `createdAt`, `demographicSnapshot`, `calibrationGuess`, `dwellMs`, `isShadow` (keeps `hasChangedVote`). Old saved votes read with safe defaults.
2. **50 seed questions** replacing the 13, with realistic distributions and per-slice counts on the new demographic keys (some slices under 10 so Rule of 10 still shows). Existing mock comments are rewritten for the new question ids (a few per question) so Perspectives isn't empty.
3. **Stealth profiling.** Answering a profile card writes its value to the profile immediately; every later vote freezes a snapshot. Remove the baseline card and Settings Age/Field pills; add "Your Context" in Settings to edit answers (affects future snapshots only). Escape hatches count as answered but skip scoring and calibration.
4. **Feed sequencer** (`feedSequencer.ts`, pure and deterministic): cards 1–2 never profile; 10 profile cards spread across positions 3–28, never adjacent; tension pairs ≥10 apart; calibration only on eligible cards, max once per 6 answers. Focus uses it; Stream keeps its own filtered list.
5. **`spectrum_5` cards** in Focus and Stream: left/right labels over 5 tappable dots, single tap votes, morphs into a 5-column distribution with your point highlighted. Wrong-tap change works the same.
6. **Mirror synthesis.** Four trait spectrums (−100…+100) unlock at 10 answers; full narrative + Principle vs. Behavior section at 25. Quiet Contradictions listed with both questions and answers.
7. **Generated Plot Twists** using story phrases and the ladder/opposite/bucket relation (e.g. "74% of people earning more than you would rather keep the pay"), falling back to a plain fact when no slice is visible or the profile is empty.

## Things that change existing behaviour

- Mirror "taking shape" journey cue currently fires at 5 answers; it will move to 10 to match the new unlock.
- Your existing test votes reference old question ids, so they won't show against the new 50 (local identity stays).
- Stream's topic dock gets the new categories (profile, work, money, relationships, self, ethics, life).

## Technical details

- Keep `src/types` / `src/services` contracts; seed file split by group to stay readable (`src/data/seed/*.ts`), built with compact helpers.
- Pure modules with tests: `feedSequencer`, `traits`, `tensions`, `plotTwist`, `stealthProfile`.
- `dwellMs` from card visibility (IntersectionObserver already in `QuestionCard`) to tap; Stream uses its own visibility timestamp.
- `isShadow` always `false` locally.
- Seed test asserts all 50 have full metadata, exactly 10 stealth, 6 pairs, 10 calibration cards.
- Update AGENTS.md rules (sequencer owns order, snapshots frozen at vote time) and roadmap.md.

## Optional ideas
- Keep one Builder card in the sequence.
- Crowd Drift / Temporal Echo using `createdAt` later.
