# Three-tab shell: Focus | Stream | Mirror, with swipe between tabs

## What changes for the user
- The top switcher has three tabs: **Focus**, **Stream**, **Mirror**. A sliding highlight follows the active tab, and it moves along with your finger while you drag.
- Swipe left or right almost anywhere to move between tabs: Focus → Stream → Mirror, and back again. Tapping a tab slides over to that page.
- **Mirror tab** = the current "Your Life Mirror" section (your analysis and the answers where you stand out), shown as a full page that scrolls.
- **Profile button** (top right) still opens the pull-up sheet, now called Settings. It keeps everything else exactly as it is: passphrase, About you, Question Studio, Mirror on your device (install and notifications), Theme and Session.
- **Stream headings move to the bottom** of the Stream page, within easy reach of your thumb. Swiping on the heading bar only scrolls it sideways, and tapping picks a heading. Swiping between headings anywhere else on the page goes away; a swipe there now changes tabs.
- Every tab keeps its place: if you leave Focus on card 4 and come back, you're still on card 4.

## Gesture rules
- A swipe only counts as horizontal after about 12px of movement, and only when it is clearly sideways (horizontal distance > 1.3 × vertical). Vertical scrolling and Focus card snapping stay as they are.
- The tab changes when you drag past 30% of the width or flick quickly; otherwise it springs back.
- No tab swipes while any sheet, drawer or dialog is open (Analysis, Settings, Login, Studio, Recovery card).
- A swipe that starts on `[data-swipe-ignore="true"]`, an input, a textarea or a slider is ignored. The Stream heading bar gets that attribute.
- Swipes that start within 24px of either screen edge are ignored, so the phone's own back gesture still works.

## Technical details
- `ViewMode` becomes `"focus" | "stream" | "mirror"`; `ViewToggle` renders three tabs plus an absolutely positioned indicator driven by a `progress` value (0–2).
- New `src/domain/tabSwipe.ts` (pure): `axisLock(dx, dy)`, `settleTab(current, dx, width, velocity)`, `shouldIgnoreStart(x, width, target)`, all unit-tested.
- New `TabPager` component: a 3-pane track using `transform: translateX`, with each pane in its own `overflow-y-auto` scroll container; all panes stay mounted. Pointer and touch handlers sit on the track, and the motion spring respects reduced motion.
- `AppShell` passes `swipeLocked = analysisId || profileOpen || loginOpen || studioOpen` to the pager.
- Split `LifeMirrorSheet`: extract `LifeMirrorPanel` (the existing "Your Life Mirror" section markup and calibration loading, logic unchanged) into the Mirror pane. The sheet keeps the remaining sections and is retitled "Settings".
- `StreamFeed`: remove the touch handlers and the `streamFilterAfterSwipe` usage (delete the helper and its tests); move the filter toolbar below the list with `pb-safe` and `data-swipe-ignore="true"`; keep scroll-into-view on the selected heading.
- Tests: update the AppShell test for three tabs; add a Mirror tab render test; update the LifeMirror tests to the split; replace the Stream swipe tests with "a swipe on the heading bar does not change the tab"; add pager tests (swipe changes tab, locked while a sheet is open, edge start ignored, Focus card kept after a round trip). Run the full suite, then check in a phone-sized browser with real touch.
- Update AGENTS.md (tab-swipe arbitration rule) and roadmap.md.
