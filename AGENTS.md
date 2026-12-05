<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- UI depends only on typed contracts in `src/types` and services in `src/services`; never read localStorage or seed files from components — keeps the backend swap and a future Capacitor iOS/Android wrapper zero-change for screens.
- Browser/device capabilities (storage, random/crypto, haptics, downloads, URL) live behind `src/platform/*` adapters so native builds can replace them.
- All identity/session persistence stays inside `src/services/identityService.ts` (Phase 2 swaps it to an HttpOnly cookie); per-persona data uses `personaKey(profileId, …)`; no fingerprinting, email, phone or passwords.
- App storage keys use the `aqa.` prefix so "Clear All Local Data" wipes exactly app state.
- Colors/fonts come only from semantic tokens in `src/styles/tokens.css` (themes via `html[data-theme]`); `src/test/no-hardcoded-colors.test.ts` enforces this for `src/components/app`.
- Rule of 10: demographic slices with sampleSize < 10 never render a percentage; use `isSliceVisible` from `src/domain/privacy.ts`.
- Build in phases per `roadmap.md`; every phase adds tests and runs the full suite before moving on.
- Votes have one source of truth (`VotesProvider`/`useVotes`, backed by `voteService`, per persona); Focus and Stream must both read it rather than keep copies.
- X-Ray rows come from `buildXRayRows` (src/domain/xray.ts), which strips distribution data from under-10 slices so components cannot render a masked percentage.
- The app has ONE service worker, src/sw.ts (injectManifest, no precache, iife for Firefox): push + notificationclick only, no fetch handler or cache writes; activate wipes all Cache Storage and reloads clients only when legacy caches existed. Registered only via src/platform/pwa.ts with dev/preview/iframe guards — stops stale-build lockups for good.
- Notification APIs live in src/platform/notifications.ts behind notificationService; permission is requested only from a button tap.
- Focus analysis previews load through commentService and select via the pure topPerspective helper so vote-camp ranking stays testable without exposing seed data to screens.
- PWA install controls use pwaService and platform adapters; installation is user-initiated with inline mobile guides.
- Keep the static public/manifest.webmanifest as the sole manifest, with root-level PNG paths shared by head links and notifications; separate standard and maskable entries prevent asset-reference drift.
- Top-level tabs (Focus | Stream | Mirror | Ask, order from `VIEW_ORDER`) live in one `TabPager` with all panes mounted; gesture arbitration is the pure `src/domain/tabSwipe.ts` (12px deadzone, 1.3 axis ratio, 30%/flick, 24px edge guard). Nested horizontal scrollers opt out with `data-swipe-ignore="true"`, and nothing inside a pane may call `scrollIntoView` horizontally (it scrolls the pager) — keeps tab swipes from fighting vertical scroll and sheets.
- Mirror tab shows the Life Mirror analysis (`LifeMirrorPanel`); the profile button's sheet is Settings only.
- Stream's floating filter dock uses the pure `nextStreamDockState` direction hysteresis; only the vertical feed drives visibility, with top/bottom recovery and stable content space, so filtering and horizontal tab gestures stay independent.
- Vote correction: one change per vote via `voteService.changeVote` (never a second `castVote`), allowed ≤ `CHANGE_SERVER_CEILING_MS` (10s) and shown in the UI for `CHANGE_UI_WINDOW_MS` (7s) from `src/domain/voteChange.ts`; it replaces the vote in place so answered counts never grow. The "still changeable" set is session-only in `VotesProvider` and is closed on tab change, card swipe-away, opening analysis or timeout — keeps the store as the rule and the UI as a hint.
- Journey cues: only `nextJourneyCue` (src/domain/journeyCues.ts) decides which single cue shows; flags persist only via `journeyService` (`aqa.journeyCues`), and every sheet/dialog/calibration/vote-correction registers with `setOverlay` so cues pause — keeps onboarding one-at-a-time and testable.
- Created questions are saved only via `submissionService.createWithAnswer`, which writes the question and the creator's answer in one write and rejects a missing answer — a created question can never exist without its first answer.
- Question Studio is an inline form (`QuestionStudioForm`) inside the Ask tab only — no pop-up and no Settings entry, so there is one place to create questions.
- Focus Card #0 (`FocusIntroCard`) shows only when `shouldShowIntro(answered)` is true at Focus mount and stays for that session; Card #0 and the next-question pill share `scrollToNextCard`, and cue timing comes only from `nextCueDelay` — avoids mid-session scroll jumps and keeps timing testable.
- Focus mode (active vs review) and its cards come only from `getFocusDeckState` (src/domain/focusDeck.ts), decided by answered-ID membership in the current pool, never vote counts; the deck stays a mount snapshot and is swapped only by explicit actions ("Review all answers", "New question ready") — keeps cards from vanishing mid-reveal while a persistent tab can still change mode.
