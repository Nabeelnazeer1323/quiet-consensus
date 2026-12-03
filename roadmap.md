# Roadmap — Batch 1 (anonymous Q&A)

Source: uploaded spec + Batch 1 plan. One phase at a time; each phase must pass `bunx vitest run` + build + its smoke check before the next starts.

- [x] 0. Baseline: test setup, regression suite skeleton, roadmap
- [x] 1. App shell, desktop frame, safe areas, 3 themes (Calm Slate / Editorial Paper / Warm Organic)
- [x] 2. Domain types, mock question/comment repositories, 13 seed questions, Rule-of-10 helper
- [x] 3. identityService (handle, 5-word passphrase, SHA-256 vault, login, fresh session, demographics)
- [x] 4. Focus feed + blind-to-revealed vote flow (voteService, haptics hook, motion)
- [x] 5. Stream view sharing vote state
- [x] 6. Calibration pacing + baseline profile prompt
- [x] 7. Analysis drawer: Perspectives, X-Ray, comments, Rule-of-10 masking
- [x] 8. Profile sheet: Life Mirror, passphrase reveal/copy, keychain form, login modal, recovery card PNG + QR, #restore= prefill, clear data
- [x] 9. Builder card, end-of-batch workshop, Question Studio
- [x] 10. PWA manifest/offline, accessibility, release pass

## Current refinement
- [x] Floating Stream topic dock: 44px touch targets, 12px bottom gap plus safe area, scroll-down hide / scroll-up return, boundary recovery; 149 regression tests and mobile/desktop browser checks pass.
- [x] Installed-app icon declarations repaired: canonical PNG references, separate standard/maskable entries and rendered head links verified; icon URLs return 200 image/png with correct dimensions; 121 tests pass. Launcher appearance still requires publishing and a Firefox device check.
- [x] Stream headings: horizontal swipe moves one filter left/right, vertical scrolling is untouched, active pill stays visible; 114 regression checks and phone-sized touch tests pass, including update-worker registration/resume checks.
- [x] Prompt-only, dismissible update pill; visible-resume checks throttled to three minutes; quiet installation row with inline mobile guides and standalone/unsupported-browser hiding.
- [x] Single push-only service worker rescues stale installs (wipes all caches, reloads once); notifications row with test notification. Real device push/rescue check needs publishing.
- [x] (superseded) Approved same-path cache cleanup with offline caching paused, install metadata retained, unrelated caches preserved, and no automatic navigation of active clients; regression suite and browser controls/saved-vote checks pass. Actual cleanup on an installed Firefox device requires publishing this release and a device check.
- [x] Focus analysis tap target: subtle rounded shadow, highest-resonance same-answer preview, Perspectives/X-Ray label and vote count; all 87 tests pass and phone/desktop tap-to-open checks pass.

## Smoke path (manual, every phase)
Open app → no login wall → Focus/Stream toggle → profile opens with handle → switch all 3 themes.
Later phases add: vote (blind before, revealed after) → reload keeps vote → switch view keeps vote → drawer → Rule-of-10 locks → login with passphrase.
Phase 4 note: Focus deck = questions unanswered when it opened; answered ones move to Stream (step 5). Perspectives pull-bar comes with the drawer in step 7.
Phase 5 note: Focus and Stream stay mounted together (hidden toggle) so switching never loses scroll or deck state. Tapping answered Stream cards opens the drawer in step 7.
Phase 6 note: calibration pacing counts Focus answers only (cooldown 6, new persona starts at 3); baseline prompt appears as the 3rd Focus card until answered or skipped. Profile editing of age/field comes in step 8.
Phase 7 note: drawer opens only for answered questions (Focus pull-bar, Stream metadata row). Seed data has no City/Area slices yet, so that tab shows an empty state. Posted comments are device-local and visible to every persona on the device (like a server would).
Phase 8 note: QR verified by decoding the downloaded PNG (restore URL). "Question Studio" entry in the sheet comes with step 9. Clear All Local Data reloads the app on purpose.
Phase 9 note: Builder card is moved to position #5 of the Focus deck (or last if fewer remain). Studio submissions are saved per persona and never enter the curated feed; also reachable from the profile sheet.
Phase 10 note: offline caching is temporarily paused for the approved cleanup release; the published /sw.js clears the old app-shell caches and unregisters. Manifest/icons remain installable. Keep this cleanup worker deployed for one release cycle before restoring guarded offline support. Real-device install/update not yet checked.

## Three-tab shell
- [x] Focus | Stream | Mirror tabs with swipe navigation; Stream headings moved to the bottom; Life Mirror split into Mirror tab + Settings sheet.

## Accidental tap correction
- [x] One-time "Wrong tap? Change" within 7s (store ceiling 10s); locks on swipe-away, tab change or opening analysis; answered count unchanged; tests + mobile browser check pass.
- [ ] Backend: move aggregate/slice counts −1/+1 and re-pick the analysis fact per choice when votes move to the server (seed percentages are fixed today).

## Journey cues
- [x] Just-in-time cues: next question (pill + one peek), Perspectives callout (answers 2–3), sideways tabs (answer 4+), Mirror unlock (answer 5+); one at a time, paused under overlays; reset by Clear All / Start Fresh; tests + mobile browser checks pass.
- [ ] Hook the future vote-6 passphrase sheet into `setOverlay`/`voteClaimed` when it is built.

## Ask tab (step by step, confirm with user between steps)
- [x] 1. Answer-on-create storage: `createWithAnswer` saves question + creator's answer in one write
- [x] 2. 4th tab in navigation (empty Ask pane)
- [x] 3. Ask form with required answer
- [x] 4. "Your questions" list (cards, newest first, own answer highlighted)
- [x] 5. Question Studio form lives in Ask; Settings entry removed, end-of-batch opens Ask
