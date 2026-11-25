import { useState } from "react";
import { cohortFeedback } from "@/domain/baseline";
import { cn } from "@/lib/utils";
import { AGE_BRACKETS, FIELDS } from "@/types/domain";
import type { AnonymousProfile } from "@/types/identity";

/** Non-blocking in-feed card: two quick pill rows + skip. */
export function BaselinePromptCard({
  demographics,
  onChange,
  onSkip,
}: {
  demographics: AnonymousProfile["demographics"];
  onChange: (d: NonNullable<AnonymousProfile["demographics"]>) => void;
  onSkip: () => void;
}) {
  const [skipped, setSkipped] = useState(false);
  const age = demographics?.ageBracket;
  const field = demographics?.field;
  const complete = !!age && !!field;

  return (
    <section data-testid="baseline-prompt" className="flex h-full snap-start snap-always flex-col justify-center gap-6 px-6">
      <div>
        <h2 className="font-headline text-2xl leading-snug text-fg">Personalize your mirror</h2>
        <p className="mt-1 text-sm text-fg-muted">100% anonymous — no email ever.</p>
      </div>
      {skipped ? (
        <p className="text-sm text-fg-secondary">No problem — you can add this anytime from your profile. Keep swiping.</p>
      ) : (
        <>
          <PillRow label="Age" options={AGE_BRACKETS} value={age} onPick={(v) => onChange({ ageBracket: v })} />
          {age && <p className="-mt-3 text-sm text-fg-secondary" role="status">{cohortFeedback(age)}</p>}
          <PillRow label="Field" options={FIELDS} value={field} onPick={(v) => onChange({ field: v })} />
          {complete ? (
            <p className="text-sm text-fg-muted">Saved. Swipe up to keep going.</p>
          ) : (
            <button
              onClick={() => {
                setSkipped(true);
                onSkip();
              }}
              className="self-start text-sm text-fg-muted underline-offset-4 hover:underline"
            >
              Skip for now
            </button>
          )}
        </>
      )}
    </section>
  );
}

function PillRow({ label, options, value, onPick }: { label: string; options: readonly string[]; value: string | undefined; onPick: (v: string) => void }) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-2 text-xs uppercase tracking-wider text-fg-muted">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o}
            aria-pressed={value === o}
            onClick={() => onPick(o)}
            className={cn(
              "min-h-11 rounded-full border px-4 text-sm transition-colors",
              value === o ? "border-line-active bg-elevated text-fg" : "border-line text-fg-secondary hover:bg-tint",
            )}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}
