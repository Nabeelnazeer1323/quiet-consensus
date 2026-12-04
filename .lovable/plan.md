# Card #0 intro in Focus + "next question" cue tune-up

## What I found in the current app
- Focus is one vertical snap list (`FocusFeed`), built once per session from the questions this profile hadn't answered (`buildFocusDeck`), followed by the end-of-deck card.
- The "Swipe up for next question" pill **is already tappable**: it's a real button that smoothly scrolls to the second card and retires the cue. Its wrapper ignores taps but the pill itself takes them, so no fix is needed for tapping; it just gets moved onto the shared helper.
- Today the cue shows 0.8s after Vote #1, comes back 0.3s after any sheet closes, and does a one-time 28px peek after 1.5s idle.
- "Start Fresh Session" and "Clear All Local Data" already reset all cue flags.
- **Mismatch with the brief:** the app has no "session only on Vote #1" rule. An anonymous profile is created when the app first loads. Card #0 won't add any extra session creation, and I won't change when sessions are created unless you ask (see Optional ideas).
- The tab is called **Mirror** in the app, so the third intro line will say "your Mirror portrait".

## Step 1 — Rules (pure logic + tests)
- `shouldShowIntro(answeredCount)`: true only at 0 answers. It's decided once when Focus opens and kept for the whole session, so the card never disappears mid-session (no scroll jump). After a reload with 1+ answers it isn't mounted at all.
- Cue timing in `src/domain/journeyCues.ts`: new `nextCueDelay({ sawIntro, afterOverlay })`:
  - saw intro → 3500ms after reveal, 400ms after a sheet closes
  - no intro (e.g. reset mid-way) → current 800ms / 300ms
- The one-time peek is skipped when the intro was shown, since that person has already swiped.
- Tests: intro at 0 vs 1+ answers; delay values for each case; cue still blocked by overlays and retired once Question #2 is reached.

## Step 2 — Card #0 in Focus
- New `FocusIntroCard` as the first snap item, using theme tokens only:
  - "See where you actually stand."
  - "Honest, anonymous questions on life, money, and what people rarely admit out loud."
  - Tap / See the twist / Build your mirror lines.
- Card #0 is about 28px shorter than the screen so the top edge of Question #1 peeks up. Question #1 onward stay full height and snap as now.
- Bottom cue button: "Swipe up to begin" (touch) / "Scroll or tap to begin" (desktop), with a slowly gliding chevron (still if reduce-motion is on).
- One `scrollToNextCard()` helper in FocusFeed scrolls to the item after the current one. Both the intro cue and the "next question" pill use it.
- "Advanced past first question" is measured from Question #1's position, not from scroll 0, so swiping from Card #0 to Question #1 doesn't retire the next-question cue too early.
- Header tabs and Log in stay visible as they are now.

## Step 3 — Reset check
- Card #0 has no stored flag; it depends only on answer count. Starting a fresh session / clearing data gives 0 answers, so Card #0 and the post-Vote #1 cue both come back. A test covers that.

## Verification
- Run the new unit tests, then the full suite with 2 workers in the background, then check the build log and run a production build.
- Phone-sized browser check: peek visible, tap "begin" lands on Q1, vote, cue appears after ~3.5s, tap it lands on Q2, reload skips Card #0.
- Report back: the cue was already tappable, plus a 4-item phone checklist.

## Technical details
- Files: `src/domain/journeyCues.ts` (+ tests), `src/hooks/useJourneyCues.tsx` (delay picks from `sawIntro`, exposed via `setIntroSeen`), `src/components/app/FocusFeed.tsx`, new `src/components/app/FocusIntroCard.tsx`, `src/domain/focusDeck.ts` (export `shouldShowIntro`).
- Intro height: `h-[calc(100%-28px)] snap-start`. Snap stays mandatory.
- No storage or database changes.

## Optional ideas
- Make session creation truly lazy (create the anonymous profile only on Vote #1). That touches identity, votes and Settings, so it's a separate piece of work.
