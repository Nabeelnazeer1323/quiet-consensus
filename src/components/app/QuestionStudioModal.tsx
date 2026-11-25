import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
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

/** Mad-Libs constrained question builder. Submissions stay local ("Submitted for Batch #2"), never in the curated feed. */
export function QuestionStudioModal({ open, onOpenChange, questions }: { open: boolean; onOpenChange: (o: boolean) => void; questions: Question[] }) {
  const { profile } = useAnonymousIdentity();
  const [draft, setDraft] = useState<StudioDraft>(EMPTY);
  const [touched, setTouched] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedQuestion[]>([]);
  const [justSent, setJustSent] = useState(false);

  useEffect(() => {
    if (open && profile) void submissionService.list(profile.id).then(setSubmitted);
    if (!open) {
      setDraft(EMPTY);
      setTouched(false);
      setJustSent(false);
    }
  }, [open, profile]);

  const flags = checkNeutrality(draft.prompt);
  const similar = useMemo(
    () => (draft.prompt.trim().length >= 12 ? findSimilar(draft.prompt, [...questions, ...submitted.map((s) => ({ id: s.id, prompt: s.prompt }))]) : null),
    [draft.prompt, questions, submitted],
  );
  const errors = validateDraft(draft);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (errors.length || !profile || !draft.template) return;
    const item = await submissionService.submit(profile.id, { template: draft.template, prompt: draft.prompt, options: [draft.optionA, draft.optionB] });
    setSubmitted((s) => [...s, item]);
    setDraft(EMPTY);
    setTouched(false);
    setJustSent(true);
  };

  const field = "w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-fg placeholder:text-fg-muted focus:border-line-active focus:outline-none";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto border-line bg-elevated text-fg sm:max-w-md">
        <DialogTitle className="font-headline text-xl">Question Studio</DialogTitle>
        <DialogDescription className="text-fg-muted">Suggest a question for Batch #2. Keep it short, neutral and answerable in one tap.</DialogDescription>

        {justSent && (
          <p role="status" className="rounded-xl border border-line px-3 py-2.5 text-sm text-fg">
            Submitted for Batch #2. Thank you — the Builder reads every one.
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
            <input aria-label="Answer A" placeholder="Answer A" maxLength={OPTION_MAX} disabled={!draft.template} value={draft.optionA} onChange={(e) => setDraft((d) => ({ ...d, optionA: e.target.value }))} className={field} />
            <input aria-label="Answer B" placeholder="Answer B" maxLength={OPTION_MAX} disabled={!draft.template} value={draft.optionB} onChange={(e) => setDraft((d) => ({ ...d, optionB: e.target.value }))} className={field} />
          </div>

          {touched && errors.length > 0 && (
            <ul className="text-sm text-anomaly" role="alert">
              {errors.map((er) => (
                <li key={er}>{er}</li>
              ))}
            </ul>
          )}

          <button type="submit" className="min-h-12 rounded-xl bg-signal text-sm font-medium text-signal-fg">
            Submit for Batch #2
          </button>
        </form>

        {submitted.length > 0 && (
          <section className="border-t border-line pt-4" data-testid="submitted-list">
            <h3 className="mb-2 text-xs uppercase tracking-wider text-fg-muted">Submitted for Batch #2 ({submitted.length})</h3>
            <ul className="flex flex-col gap-2">
              {submitted.map((s) => (
                <li key={s.id} className="text-sm text-fg-secondary">
                  {s.prompt} <span className="font-data text-xs text-fg-muted">({s.options.join(" / ")})</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </DialogContent>
    </Dialog>
  );
}
