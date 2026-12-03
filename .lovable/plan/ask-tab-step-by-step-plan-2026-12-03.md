# Ask tab — step-by-step plan

Goal: a 4th top tab, **Ask**, where a person writes a question, picks the two choices, and must pick their own answer before Create works. Create saves the question and that first answer together, in one step. The camera-style tab roller is a separate, later piece of work.

Build one step at a time and inform me before going to next step.

Order of tabs: Focus | Stream | Mirror | Ask.

## Step 1 — Rules and storage (no screen changes)

- Extend the saved question record with the creator's answer (`myAnswer`, the index of the chosen option) and a `createdAt` time.
- Add `submissionService.createWithAnswer(profileId, { template, prompt, options, answerIndex })`. It refuses to save without a valid answer and writes the question and its answer in one write, so you can never end up with a question that has no answer.
- Older saved questions without an answer keep loading (they show "No answer saved").
- Tests (new, small):
  - saving without an answer is refused, and nothing is written
  - saving with an answer stores both, and reading back returns them
  - an answer index outside the two choices is refused
  - older saved records still load
- Regression: the existing Question Studio tests stay green.

## Step 2 — Add the 4th tab to navigation (empty Ask pane)

- Add `"ask"` to the tab list and `VIEW_ORDER`; the header toggle and `TabPager` render 4 panes; swipe from Mirror goes left to Ask, and Ask is the last tab.
- Ask shows a simple placeholder heading for this step only.
- Tests:
  - update the existing `tabSwipe` and `TabPager` tests for 4 tabs (Mirror → Ask, no swipe past Ask)
  - tap on Ask selects it; switching away and back keeps the other tabs' scroll and card position (regression on the existing "all panes stay mounted" rule)
  - the journey cue "switched tab" still fires when you reach Ask
- Check on a phone-sized screen: the 4 labels fit in the header without wrapping.

## Step 3 — Ask form with required answer

- Reuse the Question Studio pieces (templates, neutrality hints, similar-question warning, length limits) in an inline form inside the Ask tab, not a pop-up.
- Below the two choices, a "Your answer" row with the two choices as tap targets. The choices update live as the person types them.
- Create is disabled until the question is valid **and** an answer is picked; a short hint says "Pick your answer to create". Editing a choice that was picked clears the pick, so the saved answer always matches the saved wording.
- On Create: save through `createWithAnswer`, clear the form, show a calm confirmation.
- Tests:
  - Create stays disabled with no answer picked; becomes enabled after picking one
  - editing the picked choice clears the pick
  - Create saves question + answer together (one call, correct index)
  - existing neutrality and length checks still block Create

## Step 4 — "Your questions" list in Ask

- Under the form, list the person's created questions with their own answer highlighted and the "Submitted for Batch #2" status.
- They stay out of the curated Focus/Stream feed (existing project rule) and are per profile, so switching profile shows that profile's list only.
- Tests:
  - a newly created question appears at the top with the chosen answer marked
  - another profile does not see it
- Regression: Focus/Stream question counts and the answered count are unchanged after creating a question (creating doesn't count as answering a feed question).

## Step 5 — Tidy the old entry points

- The Question Studio entry in Settings and the end-of-batch Builder card now open the Ask tab instead of the pop-up; remove the pop-up once nothing uses it.
- Tests: tapping those entries lands on the Ask tab. Update or remove Question Studio pop-up tests that no longer apply.

## Verification after each step

- Run the full test suite with 2 workers in the background (about 2½ minutes), not in the foreground, so it can't time out.
- Phone-sized browser check of only what that step changed.
- Commit per step, so any step can be undone on its own.

## Technical details

- Files: `src/types/submission.ts`, `src/services/submissionService.ts`, `src/types/domain.ts` (`ViewMode`, `VIEW_ORDER`), `src/components/app/ViewToggle.tsx`, `TabPager.tsx`, `AppShell.tsx`, new `src/components/app/AskPanel.tsx`, `QuestionStudioModal.tsx` (logic extracted into a shared form, then retired), `src/domain/questionQuality.ts` (add `canCreate(draft, answerIndex)` pure helper, unit-tested).
- Storage stays device-local under `personaKey(profileId, "submissions")` with the `aqa.` prefix, so "Clear All Local Data" removes it.
- No database changes in this phase.

## Optional ideas

- Let the person's own question appear in their own Stream marked "Yours".
- Allow more than two choices (needs the five-point question work from the metadata plan).