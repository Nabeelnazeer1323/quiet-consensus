# Progressive just-in-time journey cues

## What exists today (checked in the code)
- The third tab is called **Mirror**, not "You". Cue copy will say Mirror, for example "Swipe sideways anytime for Stream & Mirror".
- There is no "Reset local session" button. Settings has "Start Fresh Session" (new persona) and "Clear All Local Data", which wipes every `aqa.` key. Cues will be reset by both.
- There is no Vote #6 passphrase sheet and no Mirror unlock threshold yet.
  - The Vote #6 guard is built as a general "a sheet claimed this vote" check. It does nothing until that sheet exists.
  - The Mirror is "taking shape" from the 5th answer. Mirror needs answers to show outliers, and 5 answers lets Milestone 4 come after Milestone 3, which follows vote 4.
- Animations already follow the device's reduced-motion setting app-wide.

## What the user sees
1. **Next question (vote 1 in Focus)**
   - About 0.8 s after the first reveal, a pill appears at the bottom of the card, below the "Wrong tap? Change" slot. It reads "Swipe up for next question" with an upward chevron glide, or "Scroll or tap for next question" on a device with no touchscreen.
   - Tapping the pill scrolls smoothly to card 2.
   - After 1.5 s of inactivity, the feed peeks about 28 px toward the next card once and springs back. Any touch, scroll or key press cancels it.
   - Opening Perspectives hides the pill. It returns about 0.3 s after the drawer closes, and the peek gets one more chance if it hasn't run yet.
   - Moving past card 1 retires this cue for good.
2. **Perspectives (vote 2 or 3)**: a calm callout above the Perspectives & X-Ray bar reads "Tap to read why others voted differently". Opening Perspectives once retires it.
3. **Tabs (after vote 4)**: a quiet pill under the tab header with left and right chevrons reads "Swipe sideways anytime for Stream & Mirror". It has a dismiss ×. Any tab switch, the × or 6 seconds retires it.
4. **Mirror (5th answer)**: a small pulse dot on the Mirror tab, plus a pill reading "Your Mirror is taking shape · View". Tapping View opens Mirror. Visiting Mirror by any route retires it.

Rules for all cues:
- Only one cue shows at a time, in priority order 1 → 4.
- Cues hide while any sheet or dialog is open: Perspectives, Settings, login, Question Studio, or a "Wrong tap? Change" edit in progress.
- Cues never appear on a vote that opened a sheet; they wait for the next reveal.
- With reduced motion, the pills are static and there is no glide or peek.

## Rules (tested)
- `nextJourneyCue(state, context)` is a pure function that returns at most one cue:
  - `nextQuestion` when `hasAdvancedFocusCard` is false and the first Focus card is answered.
  - `perspectives` at answered count 2–3 while `hasOpenedPerspectives` is false.
  - `tabs` at count ≥ 4 while `hasSwitchedTab` is false.
  - `mirror` at count ≥ 5 while `hasVisitedYouAfterUnlock` is false.
  - It returns `null` while an overlay or vote-claimed sheet is active.
- Each completion action sets its flag, and the flags persist across reloads.
- "Clear All Local Data" and "Start Fresh Session" both reset the flags.

## Technical details
- `src/platform/journeyCues.ts`: reads and writes one `aqa.journeyCues` JSON object through the storage adapter, separate from vote records. The four flags keep the requested names, including `hasVisitedYouAfterUnlock`. `resetJourneyCues()` is called from the Start Fresh path, and Clear All already wipes the `aqa.` prefix.
- `src/services/journeyService.ts`: wraps the platform file, so components never touch storage.
- `src/domain/journeyCues.ts`: `nextJourneyCue` plus constants: 800 ms delay, 300 ms return after the drawer, 1500 ms idle before the peek, 28 px peek, 6000 ms tab-cue timeout, Mirror threshold 5.
- `src/hooks/useJourneyCues.tsx`: a provider in `AppShell`. It exposes `activeCue`, `markDone(flag)` and `setOverlay(name, open)`. AppShell reports the open state of its drawer, sheet and dialogs. `useVoteChange` reports when a change is in progress.
- `src/components/app/JourneyCuePill.tsx` and `PerspectivesCallout.tsx`: token-only styling. Motion uses `useReducedMotion` to skip the glide.
- `FocusFeed`:
  - Gets a ref to the scroll container, so the pill tap can call `scrollTo({ top: cardHeight, behavior: "smooth" })` and the peek can scroll by 28 px and back.
  - The peek cancels on `pointerdown`, `wheel` or `keydown`.
  - Advancing past card 1 is detected with an IntersectionObserver on deck card 2 (or the next item).
  - Pill placement: the pill is fixed to the Focus pane bottom with safe-area padding, and the card's bottom padding grows only while the pill shows.
- Tab switching: AppShell's `view` change sets `hasSwitchedTab`, and entering `mirror` also sets the Mirror flag. Analysis drawer open sets `hasOpenedPerspectives`.
- `AppHeader`: takes `pulseMirror` to show the dot.
- Tests:
  - A domain test for `nextJourneyCue` priorities and guards.
  - A platform test for persistence and reset.
  - Component tests with fake timers: cue 1 appears after 0.8 s, hides with the drawer open and returns after close, the pill tap advances and retires it, then cues 2 → 4 appear in sequence and retire on use.
  - Run the full suite.
- Browser check on a phone-sized viewport:
  - Clear data, vote, open and close Perspectives: the peek runs once, and the pill shows without covering the change link.
  - Swipe and pill tap both advance.
  - Cues 2–4 appear in order.
  - Clearing data brings cue 1 back.
- AGENTS.md rule (one cue at a time from `nextJourneyCue`, flags only in `journeyService`) and a roadmap entry.
