import { useEffect, useMemo, useState } from "react";
import {
  checkNeutrality,
  findSimilar,
  neutralize,
  OPTION_MAX,
  PROMPT_MAX,
  STUDIO_TEMPLATES,
  templateStarter,
  validateDraft,
  type StudioDraft,
} from "@/domain/questionQuality";
import { useAnonymousIdentity } from "@/hooks/useAnonymousIdentity";
import { cn } from "@/lib/utils";
import { submissionService } from "@/services/submissionService";
import type { Question } from "@/types/domain";
import type { SubmittedQuestion } from "@/types/submission";

const EMPTY: StudioDraft = { template: null, prompt: "", optionA: "", optionB: "" };

/** Mad-Libs constrained question builder (Question Studio) shown inline in the Ask tab.
 * The creator must pick their own answer; Create saves question + answer in one write. */
export function QuestionStudioForm({ questions }: { questions: Question[] }) {
  const { profile } = useAnonymousIdentity();
  const [draft, setDraft] = useState<StudioDraft>(EMPTY);
  const [answer, setAnswer] = useState<0 | 1 | null>(null);
  const [touched, setTouched] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedQuestion[]>([]);
  const [justSent, setJustSent] = useState(false);

  useEffect(() => {
    if (profile) void submissionService.list(profile.id).then(setSubmitted);
  }, [profile]);

  const flags = checkNeutrality(draft.prompt);
  const similar = useMemo(
    () => (draft.prompt.trim().length >= 12 ? findSimilar(draft.prompt, [...questions, ...submitted.map((s) => ({ id: s.id, prompt: s.prompt }))]) : null),
    [draft.prompt, questions, submitted],
  );
  const errors = validateDraft(draft);
  const canCreate = errors.length === 0 && answer !== null;

  const editOption = (i: 0 | 1, value: string) => {
    setDraft((d) => (i === 0 ? { ...d, optionA: value } : { ...d, optionB: value }));
    if (answer === i) setAnswer(null); // editing the picked choice clears the pick
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!canCreate || !profile || !draft.template || answer === null) return;
    const item = await submissionService.createWithAnswer(profile.id, {
      template: draft.template,
      prompt: draft.prompt,
      options: [draft.optionA, draft.optionB],
      answerIndex: answer,
    });
    setSubmitted((s) => [item, ...s]);
    setDraft(EMPTY);
    setAnswer(null);
    setTouched(false);
    setJustSent(true);
  };

  const field = "w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-fg placeholder:text-fg-muted focus:border-line-active focus:outline-hidden";
  const choices: [string, string] = [draft.optionA.trim(), draft.optionB.trim()];

  return (
    <div className="flex flex-col gap-4">
      {justSent && (
        <p role="status" className="rounded-xl border border-line px-3 py-2.5 text-sm text-fg">
          Question created with your answer. It's submitted for Batch #2.
        </p>
      )}
        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
          <div role="group" aria-label="Template" className="flex flex-wrap gap-2">
            {STUDIO_TEMPLATES.map((t) => (
              <button
                type="button"
                key={t}
                aria-pressed={draft.template === t}
                onClick={() => {
                  setJustSent(false);
                  setAnswer(null);
                  setDraft({ template: t, ...templateStarter(t) });
                }}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-[13px] transition-colors",
                  draft.template === t ? "border-line-active bg-tint text-fg" : "border-line text-fg-muted hover:text-fg-secondary",
                )}
              >
                {t}
              </button>
            ))}
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs text-fg-muted">Question</span>
            <textarea
              aria-label="Question"
              rows={2}
              maxLength={PROMPT_MAX + 20}
              value={draft.prompt}
              disabled={!draft.template}
              placeholder={draft.template ? "" : "Pick a template first"}
              onChange={(e) => setDraft((d) => ({ ...d, prompt: e.target.value }))}
              className={cn(field, "resize-none")}
            />
            <span className="self-end font-data text-[11px] text-fg-muted">
              {draft.prompt.trim().length}/{PROMPT_MAX}
            </span>
          </label>

          {flags.length > 0 && (
            <div className="rounded-xl border border-anomaly/40 px-3 py-2.5 text-sm" data-testid="neutrality-hint">
              <p className="text-fg">Sounds a little loaded: {flags.map((f) => `"${f.phrase}"`).join(", ")}.</p>
              <button type="button" onClick={() => setDraft((d) => ({ ...d, prompt: neutralize(d.prompt) }))} className="mt-1 text-fg-secondary underline underline-offset-2">
                Use neutral phrasing
              </button>
            </div>
          )}
          {similar && (
            <p className="rounded-xl border border-line px-3 py-2.5 text-sm text-fg-secondary" data-testid="duplicate-hint">
              Similar question exists: “{similar.prompt}”
            </p>
          )}

          <div className="grid grid-cols-2 gap-2">
            <input aria-label="Answer A" placeholder="Answer A" maxLength={OPTION_MAX} disabled={!draft.template} value={draft.optionA} onChange={(e) => editOption(0, e.target.value)} className={field} />
            <input aria-label="Answer B" placeholder="Answer B" maxLength={OPTION_MAX} disabled={!draft.template} value={draft.optionB} onChange={(e) => editOption(1, e.target.value)} className={field} />
          </div>

          <div role="group" aria-label="Your answer" className="flex flex-col gap-1.5">
            <span className="text-xs text-fg-muted">Your answer</span>
            <div className="grid grid-cols-2 gap-2">
              {choices.map((c, i) => (
                <button
                  type="button"
                  key={i}
                  disabled={!c}
                  aria-pressed={answer === i}
                  onClick={() => setAnswer(i as 0 | 1)}
                  className={cn(
                    "min-h-11 truncate rounded-xl border px-3 text-sm transition-colors disabled:opacity-40",
                    answer === i ? "border-line-active bg-tint text-fg" : "border-line text-fg-secondary",
                  )}
                >
                  {c || (i === 0 ? "Answer A" : "Answer B")}
                </button>
              ))}
            </div>
          </div>

          {touched && errors.length > 0 && (
            <ul className="text-sm text-anomaly" role="alert">
              {errors.map((er) => (
                <li key={er}>{er}</li>
              ))}
            </ul>
          )}

          {touched && errors.length === 0 && answer === null && (
            <p role="alert" className="text-sm text-anomaly">Pick your own answer to create the question.</p>
          )}

          <button type="submit" aria-disabled={!canCreate} className={cn("min-h-12 rounded-xl bg-signal text-sm font-medium text-signal-fg", !canCreate && "opacity-50")}>
            Create
          </button>
        </form>

        {submitted.length > 0 && (
          <section className="border-t border-line pt-4" data-testid="submitted-list">
            <h3 className="mb-2 text-xs uppercase tracking-wider text-fg-muted">Your questions ({submitted.length})</h3>
            <ul className="flex flex-col gap-2">
              {submitted.map((s) => (
                <li key={s.id} className="text-sm text-fg-secondary">
                  {s.prompt}{" "}
                  <span className="font-data text-xs text-fg-muted">
                    ({s.options.map((o, i) => (i === s.myAnswer ? `✓ ${o}` : o)).join(" / ")}) · Submitted for Batch #2
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
    </div>
  );
}
