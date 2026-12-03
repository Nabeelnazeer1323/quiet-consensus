import type { Question } from "@/types/domain";
import { QuestionStudioForm } from "./QuestionStudioForm";

/** Ask tab: create a question and answer it in one step (reuses the Question Studio form). */
export function AskPanel({ questions }: { questions: Question[] }) {
  return (
    <section aria-labelledby="ask-heading" className="mx-auto flex h-full max-w-md flex-col gap-4 overflow-y-auto px-5 pb-10 pt-8">
      <div className="flex flex-col gap-2">
        <h2 id="ask-heading" className="font-headline text-2xl text-fg">Ask a question</h2>
        <p className="text-sm text-fg-muted">Keep it short and neutral, set two choices, then pick your own answer.</p>
      </div>
      <QuestionStudioForm questions={questions} />
    </section>
  );
}
