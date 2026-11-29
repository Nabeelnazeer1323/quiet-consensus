# One-time accidental tap correction (7-second grace window)

## What the user sees
- After voting on a card (Focus or Stream), a muted "Wrong tap? Change" link appears below the reveal, in a fixed-height slot so nothing jumps. It fades out after 7 seconds. No countdown, toast or popup.
- It disappears and the vote locks early if the user swipes to another Focus card, switches tab, or opens Perspectives / X-Ray for that question.
- Tapping it pauses the timer and shows the options again, with the original pick subtly marked and a quiet "Cancel" link.
  - Tapping a different option changes the vote: bars and analysis fact animate to the new answer, and the link never comes back for that question.
  - Tapping Cancel, or the original option, returns to the reveal without using up the change. The timer resumes with whatever time was left.
- A calibration guess is not asked again during a change.
- Focus, Stream and Mirror show the new answer right away.

## Rules (tested)
1. Change allowed only if `hasChangedVote` is false and no more than 10,000 ms have passed since `votedAt`. The UI window is 7 s; the extra 3 s is a buffer for a future server call.
2. Picking the same option does nothing and leaves `hasChangedVote` false.
3. A successful change replaces the vote in place, keeps the original `votedAt`, and sets `hasChangedVote = true`.
4. The answered count stays the same, so the vote-6 nudge and Mirror unlocks do not fire early.
5. A second change, or a change after the time limit, is rejected and the stored vote stays the same.

## How it works today (checked in the code)
- Votes are stored per persona by `voteService.castVote`, which ignores a repeat vote. `VoteResult` already has `votedAt`.
- The answered count is `Object.keys(votes).length`, so replacing a vote in place keeps it the same.
- The percentages and the analysis fact are fixed seed data per question. The user's own vote does not change any count, and there is no per-choice choice of fact. So for now, "updating" means the selected bar, the headline and minority/majority styling follow the new option. Moving counts by ±1 and choosing a new fact are backend work for later (noted in roadmap).

## Technical details
- `src/types/domain.ts`: `VoteResult` gets `hasChangedVote?: boolean`. Older stored votes read as false.
- `src/services/voteService.ts`: add `changeVote(profileId, { questionId, newOptionId, now? })`. It returns `{ status: "changed" | "noop" | "rejected", vote }` and uses the clock from the platform adapter so tests can control time. Its doc comment marks the place for a future ±1 count update.
- `src/domain/voteChange.ts` (pure): `CHANGE_UI_WINDOW_MS = 7000`, `CHANGE_SERVER_CEILING_MS = 10000`, `canChangeVote(vote, now)`. Shared by the service and the UI.
- `src/hooks/useVotes.tsx`: add `changeVote(questionId, optionId)`. Also add a session-only lock set with `lockChange(questionId)` and `isChangeLocked(questionId)` that is never stored. Votes cast before this session count as locked.
- `src/hooks/useGraceWindow.ts`: a pausable 7 s timer per question that reads the context lock.
- `src/components/app/VoteChangeControl.tsx`: the muted link and Cancel, styled with tokens only and a fade-out transition in a fixed-height slot.
- `QuestionCard` / `StreamCard`: a new `changing` state shows the options again (original marked with `data-original`). The selection calls `changeVote` instead of `vote`, and `MorphingResultBars` animates the change.
- `FocusFeed`: lock the active question when the active card index changes. `AppShell` locks when `AnalysisDrawer` opens for a question and when the tab changes. Calibration is skipped when the vote already exists.
- Tests: rules 1–5 in `src/services/__tests__/voteService.test.ts` and `src/domain/__tests__/voteChange.test.ts`. A component test covers change, cancel, lock-on-drawer and expiry with fake timers. Then run the full suite.
- Browser check on a mobile viewport: link appears and fades with no layout shift; change updates Focus, Stream and Mirror; swiping or opening Perspectives removes the link.
- Add a short rule about the one-change limit, the 7/10 s windows and the session-only lock to AGENTS.md, plus a roadmap entry.
