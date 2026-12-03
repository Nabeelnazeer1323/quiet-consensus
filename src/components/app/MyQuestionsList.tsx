import { sortMyQuestions } from "@/domain/myQuestions";
import { cn } from "@/lib/utils";
import type { SubmittedQuestion } from "@/types/submission";

/** "Your questions" in the Ask tab: newest first, the creator's own answer highlighted. */
export function MyQuestionsList({ items }: { items: SubmittedQuestion[] }) {
  return (
    <section aria-labelledby="my-questions-heading" className="border-t border-line pt-4" data-testid="submitted-list">
      <h3 id="my-questions-heading" className="mb-3 text-xs uppercase tracking-wider text-fg-muted">
        Your questions ({items.length})
      </h3>
      {items.length === 0 ? (
        <p className="text-sm text-fg-muted">Questions you create appear here with your answer.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {sortMyQuestions(items).map((s) => (
            <li key={s.id} data-testid="my-question" className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-sm text-fg">{s.prompt}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {s.options.map((o, i) => {
                  const mine = i === s.myAnswer;
                  return (
                    <span
                      key={i}
                      data-mine={mine || undefined}
                      className={cn("min-w-0 truncate rounded-xl border px-3 py-2 text-center text-[13px]", mine ? "border-line-active bg-tint text-fg" : "border-line text-fg-muted")}
                    >
                      {mine && <span className="sr-only">Your answer: </span>}
                      {o}
                    </span>
                  );
                })}
              </div>
              <p className="mt-2 font-data text-[11px] text-fg-muted">Submitted for Batch #2</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
