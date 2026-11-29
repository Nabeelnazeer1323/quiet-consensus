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
- [x] Safe PWA refresh notices and browser-specific installation controls; regression suite and phone/desktop guide + saved-vote checks pass. Update lifecycle tested with simulated releases; actual Firefox install/update still needs a published-device check.
- [ ] Firefox stale-cache cleanup release — waiting for permission to temporarily pause offline use for one published release.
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
Phase 10 note: offline worker registers only on the published site (never in preview/dev; ?sw=off removes it). Pages load offline after one online visit. Real-device install not yet checked.
