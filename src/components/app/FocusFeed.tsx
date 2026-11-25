import { Fragment, useState } from "react";
import { BASELINE_PROMPT_POSITION } from "@/domain/baseline";
import { perceptionGapCopy } from "@/domain/calibration";
import { useAnonymousIdentity } from "@/hooks/useAnonymousIdentity";
import { useCalibrationPacing } from "@/hooks/useCalibrationPacing";
import { useVotes } from "@/hooks/useVotes";
import type { BaselinePromptStatus } from "@/services/calibrationService";
import { calibrationService } from "@/services/calibrationService";
import type { Question } from "@/types/domain";
import { BaselinePromptCard } from "./BaselinePromptCard";
import { QuestionCard } from "./QuestionCard";

/**
 * Snap feed of questions this persona hadn't answered when the deck opened.
 * Cards answered during the session stay revealed in place; previously answered ones
 * live in Stream (prevents cherry-picking). Parent keys this by profile id.
 * Calibration pacing counts Focus answers only.
 */
export function FocusFeed({
  questions,
  baselineStatus,
  onOpenAnalysis,
}: {
  questions: Question[];
  baselineStatus: BaselinePromptStatus;
  onOpenAnalysis: (id: string) => void;
}) {
  const { votes, vote } = useVotes();
  const { profile, updateDemographics } = useAnonymousIdentity();
  const pacing = useCalibrationPacing(profile!.id);
  const [deck] = useState(() => questions.filter((q) => !votes[q.id]));
  const [showBaseline] = useState(() => baselineStatus === "pending" && !profile?.demographics?.ageBracket);
  const [calibrating, setCalibrating] = useState<string | null>(null);

  const handleVote = (q: Question, optionId: string) => {
    if (votes[q.id] || calibrating === q.id) return;
    if (pacing.onAnswered(q)) setCalibrating(q.id);
    void vote(q.id, optionId);
  };

  const baseline = (
    <BaselinePromptCard
      demographics={profile?.demographics}
      onChange={(d) => {
        void updateDemographics(d).then(() => {
          const next = { ...profile?.demographics, ...d };
          if (next.ageBracket && next.field) void calibrationService.setBaselinePromptStatus(profile!.id, "done");
        });
      }}
      onSkip={() => void calibrationService.setBaselinePromptStatus(profile!.id, "skipped")}
    />
  );

  return (
    <div className="h-full snap-y snap-mandatory overflow-y-scroll overscroll-contain scrollbar-none" data-testid="focus-feed">
      {deck.map((q, i) => {
        const optionId = votes[q.id]?.optionId;
        const rec = pacing.results[q.id];
        return (
          <Fragment key={q.id}>
            {showBaseline && i === Math.min(BASELINE_PROMPT_POSITION, deck.length) && baseline}
            <QuestionCard
              question={q}
              votedOptionId={optionId}
              onVote={(o) => handleVote(q, o)}
              calibrating={calibrating === q.id}
              onCalibrate={(g) => {
                pacing.record(q.id, g, q.distribution[optionId ?? ""] ?? 0);
                setCalibrating(null);
              }}
              onOpenAnalysis={() => onOpenAnalysis(q.id)}
              perceptionGap={rec?.guess ? perceptionGapCopy(rec.guess, rec.actualPct) : undefined}
            />
          </Fragment>
        );
      })}
      {showBaseline && deck.length < BASELINE_PROMPT_POSITION && baseline}
      <section className="flex h-full snap-start flex-col items-center justify-center gap-3 px-8 text-center" data-testid="end-of-deck">
        <p className="font-headline text-2xl text-fg">You've reached the end of Batch #1.</p>
        <p className="text-sm text-fg-muted">The workshop for Batch #2 arrives in a later step.</p>
      </section>
    </div>
  );
}
