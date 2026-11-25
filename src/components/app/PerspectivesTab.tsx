import { useCallback, useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { useAnonymousIdentity } from "@/hooks/useAnonymousIdentity";
import { cn } from "@/lib/utils";
import { MAX_COMMENT_LENGTH, commentService, type CommentWithState } from "@/services/commentService";
import type { Question } from "@/types/domain";

export function PerspectivesTab({ question, myOptionId }: { question: Question; myOptionId: string }) {
  const { profile } = useAnonymousIdentity();
  const [comments, setComments] = useState<CommentWithState[]>([]);
  const [camp, setCamp] = useState<string>("all");
  const [draft, setDraft] = useState("");
  const pid = profile?.id ?? "";

  const load = useCallback(async () => {
    setComments(await commentService.listComments(question.id, pid));
  }, [question.id, pid]);
  useEffect(() => {
    void load();
  }, [load]);

  const optLabel = (id: string) => question.options.find((o) => o.id === id)?.label ?? "";
  const shown = camp === "all" ? comments : comments.filter((c) => c.optionId === camp);

  const post = async () => {
    if (!profile || !draft.trim()) return;
    await commentService.addComment(profile, question.id, myOptionId, draft);
    setDraft("");
    setCamp("all");
    await load();
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div role="toolbar" aria-label="Camp filter" className="flex gap-2 overflow-x-auto px-4 pb-3 scrollbar-none">
        {[{ id: "all", label: "All" }, ...question.options.map((o) => ({ id: o.id, label: `Voted: ${o.label}` }))].map((f) => (
          <button
            key={f.id}
            aria-pressed={camp === f.id}
            onClick={() => setCamp(f.id)}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1 text-[13px] transition-colors",
              camp === f.id ? "border-line-active bg-elevated text-fg" : "border-line text-fg-muted",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4" data-testid="comments">
        {question.builderNote && (
          <div className="mb-3 rounded-xl border border-builder/50 bg-tint p-3" data-testid="builder-note">
            <p className="mb-1 text-xs text-builder">Pinned • The Builder</p>
            <p className="text-sm leading-relaxed text-fg">{question.builderNote}</p>
          </div>
        )}
        <ul className="flex flex-col divide-y divide-line">
          {shown.map((c) => (
            <li key={c.id} className="py-3" data-testid="comment">
              <p className="mb-1 flex flex-wrap items-center gap-x-1.5 font-data text-[11px] text-fg-muted">
                <span className="text-fg-secondary">{c.authorHandle}</span>
                <span>• Voted: {optLabel(c.optionId)}</span>
                {c.ageBracket && <span>• {c.ageBracket}</span>}
                {c.field && <span>• {c.field}</span>}
                {c.badge === "founding-100" && <span className="rounded-full border border-line px-1.5">Founding 100</span>}
                {c.badge === "builder" && <span className="rounded-full border border-builder/60 px-1.5 text-builder">The Builder</span>}
              </p>
              <p className="text-sm leading-relaxed text-fg">{c.text}</p>
              <button
                onClick={async () => {
                  await commentService.toggleResonance(pid, c.id);
                  await load();
                }}
                aria-pressed={c.resonatedByMe}
                aria-label={`Resonates, ${c.resonance}`}
                className={cn("mt-1.5 inline-flex items-center gap-1 text-xs", c.resonatedByMe ? "text-signal" : "text-fg-muted hover:text-fg-secondary")}
              >
                <ArrowUp className="size-3.5" strokeWidth={1.75} /> Resonates <span className="font-data">{c.resonance}</span>
              </button>
            </li>
          ))}
          {shown.length === 0 && <li className="py-8 text-center text-sm text-fg-muted">No perspectives from this camp yet.</li>}
        </ul>
      </div>

      <form
        className="pb-safe flex items-end gap-2 border-t border-line bg-drawer px-4 pt-3 pb-4"
        onSubmit={(e) => {
          e.preventDefault();
          void post();
        }}
      >
        <label className="sr-only" htmlFor="composer">Add your perspective</label>
        <textarea
          id="composer"
          rows={1}
          maxLength={MAX_COMMENT_LENGTH}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={`Add a perspective (as Voted: ${optLabel(myOptionId)})`}
          className="max-h-28 min-h-11 flex-1 resize-none rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-fg placeholder:text-fg-muted focus:border-line-active focus:outline-none"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          className="min-h-11 rounded-xl bg-signal px-4 text-sm font-medium text-signal-fg disabled:opacity-40"
        >
          Post
        </button>
      </form>
    </div>
  );
}
