import { useEffect, useState } from "react";
import { radarAccuracy, type CalibrationState } from "@/domain/calibration";
import { findOutliers, outlierCopy } from "@/domain/lifeMirror";
import { useAnonymousIdentity } from "@/hooks/useAnonymousIdentity";
import { useVotes } from "@/hooks/useVotes";
import { calibrationService } from "@/services/calibrationService";
import type { Question } from "@/types/domain";

/** The Mirror tab: your Life Mirror analysis (moved out of the settings sheet unchanged). */
export function LifeMirrorPanel({ questions }: { questions: Question[] }) {
  const { profile } = useAnonymousIdentity();
  const { votes } = useVotes();
  const [calib, setCalib] = useState<CalibrationState | null>(null);

  useEffect(() => {
    if (profile) void calibrationService.load(profile.id).then(setCalib);
  }, [profile, votes]);

  const answered = Object.keys(votes).length;
  const outliers = findOutliers(questions, votes);
  const radar = calib ? radarAccuracy(calib.results) : { checks: 0, accurate: 0 };

  return (
    <div className="h-full overflow-y-auto overscroll-contain px-5 pt-5 pb-10" data-testid="mirror-panel">
      <h2 className="mb-3 text-xs uppercase tracking-wider text-fg-muted">Your Life Mirror</h2>
      <p className="text-sm text-fg-secondary">
        <span className="font-data text-2xl text-fg">{answered}</span> {answered === 1 ? "question" : "questions"} answered
      </p>
      {outliers.length > 0 && (
        <div className="mt-4" data-testid="outliers">
          <p className="mb-2 text-xs uppercase tracking-wider text-fg-muted">Your Outliers</p>
          <ul className="flex flex-col gap-2">
            {outliers.map((o) => (
              <li key={o.question.id} className="rounded-xl border border-line bg-surface px-3 py-2.5 text-sm">
                <span className="text-fg-muted">{outlierCopy(o)} </span>
                <span className="text-fg">“{o.question.prompt}”</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {radar.checks > 0 && (
        <p className="mt-4 rounded-xl border border-line bg-tint px-3 py-2.5 text-sm text-fg-secondary" data-testid="social-radar">
          Social Radar: you read the crowd right on {radar.accurate} of {radar.checks} check{radar.checks === 1 ? "" : "s"}.
        </p>
      )}
    </div>
  );
}
