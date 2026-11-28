import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { topPerspective } from "@/domain/topPerspective";
import { useAnonymousIdentity } from "@/hooks/useAnonymousIdentity";
import { commentService } from "@/services/commentService";
import type { Question } from "@/types/domain";

export function AnalysisPreviewButton({ question, optionId, onOpen }: {
  question: Question;
  optionId: string;
  onOpen?: (() => void) | undefined;
}) {
  const { profile } = useAnonymousIdentity();
  const pid = profile?.id ?? "";
  const { data: comments = [] } = useQuery({
    queryKey: ["analysis-preview", question.id, pid],
    queryFn: () => commentService.listComments(question.id, pid),
    enabled: !!pid,
  });
  const top = topPerspective(comments, optionId);

  return (
    <Button
      variant="outline"
      onClick={onOpen}
      aria-label="Explore Perspectives & X-Ray"
      className="h-auto w-full flex-col items-stretch gap-2 whitespace-normal rounded-lg border-line bg-elevated px-3.5 py-3 text-left font-normal text-fg shadow-analysis transition-colors hover:border-line-active hover:bg-elevated active:bg-tint"
    >
      {top && <span className="line-clamp-2 text-[13px] leading-relaxed text-fg-secondary">“{top.text}”</span>}
      <span className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 flex-col gap-1">
          <span className="text-sm font-medium">Perspectives &amp; X-Ray</span>
          <span className="font-data text-[11px] text-fg-muted">
            {question.perspectiveCount.toLocaleString("en-US")} perspectives · {question.totalVotes.toLocaleString("en-US")} votes
          </span>
        </span>
        <ArrowRight aria-hidden="true" className="text-fg-secondary" />
      </span>
    </Button>
  );
}