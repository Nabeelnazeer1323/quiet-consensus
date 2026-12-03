/** Ask tab: create a question and answer it in one step. Form arrives in step 3. */
export function AskPanel() {
  return (
    <section aria-labelledby="ask-heading" className="mx-auto flex h-full max-w-md flex-col gap-2 overflow-y-auto px-5 pt-8">
      <h2 id="ask-heading" className="font-headline text-2xl text-fg">Ask a question</h2>
      <p className="text-sm text-fg-muted">Write a question, set two choices and pick your own answer.</p>
    </section>
  );
}
