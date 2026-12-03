import { useEffect, useState } from "react";
import { radarAccuracy, type CalibrationState } from "@/domain/calibration";
import { findOutliers, outlierCopy } from "@/domain/lifeMirror";
import { useAnonymousIdentity } from "@/hooks/useAnonymousIdentity";
import { useVotes } from "@/hooks/useVotes";
import { calibrationService } from "@/services/calibrationService";
import { TRAIT_AXES, type Question } from "@/types/domain";
import { AXIS_POLES, NARRATIVE_UNLOCK_ANSWERS, TRAIT_UNLOCK_ANSWERS, narrative, scoreTraits, temperamentTitle, type TraitScores } from "@/domain/traits";
import { findContradictions, type QuietContradiction } from "@/domain/tensions";

/** The Mirror tab: your Life Mirror analysis (moved out of the settings sheet unchanged). */
export function LifeMirrorPanel({ questions }: { questions: Question[] }) {
  const { profile } = useAnonymousIdentity();
  const { votes } = useVotes();
  const [calib, setCalib] = useState<CalibrationState | null>(null);

  useEffect(() => {
    if (profile) void calibrationService.load(profile.id).then(setCalib);
  }, [profile, votes]);

  const answered = Object.keys(votes).length;
  const scores = scoreTraits(questions, votes);
  const contradictions = findContradictions(questions, votes);
  const outliers = findOutliers(questions, votes);
  const radar = calib ? radarAccuracy(calib.results) : { checks: 0, accurate: 0 };

  return (
    <div className="h-full overflow-y-auto overscroll-contain px-5 pt-5 pb-10" data-testid="mirror-panel">
      <h2 className="mb-3 text-xs uppercase tracking-wider text-fg-muted">Your Life Mirror</h2>
      <p className="text-sm text-fg-secondary">
        <span className="font-data text-2xl text-fg">{answered}</span> {answered === 1 ? "question" : "questions"} answered
      </p>
      <Synthesis answered={answered} scores={scores} contradictions={contradictions} />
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

function Synthesis({ answered, scores, contradictions }: { answered: number; scores: TraitScores; contradictions: QuietContradiction[] }) {
  if (answered < TRAIT_UNLOCK_ANSWERS) {
    const left = TRAIT_UNLOCK_ANSWERS - answered;
    return (
      <p className="mt-4 rounded-xl border border-dashed border-line px-3 py-2.5 text-sm text-fg-muted" data-testid="traits-locked">
        Answer {left} more {left === 1 ? "question" : "questions"} to see your four spectrums.
      </p>
    );
  }
  const full = answered >= NARRATIVE_UNLOCK_ANSWERS;
  return (
    <section className="mt-5" data-testid="traits">
      <p className="mb-1 text-xs uppercase tracking-wider text-fg-muted">Your temperament (rough read)</p>
      <p className="mb-3 font-headline text-xl text-fg" data-testid="temperament">{temperamentTitle(scores)}</p>
      <ul className="flex flex-col gap-3">
        {TRAIT_AXES.map((axis) => {
          const v = scores[axis];
          return (
            <li key={axis} data-testid={`trait-${axis}`} aria-label={`${AXIS_POLES[axis].neg} to ${AXIS_POLES[axis].pos}: ${v}`}>
              <div className="mb-1 flex justify-between text-xs text-fg-muted">
                <span>{AXIS_POLES[axis].neg}</span>
                <span>{AXIS_POLES[axis].pos}</span>
              </div>
              <div className="relative h-2 rounded-full bg-bar-track">
                <span className="absolute inset-y-0 left-1/2 w-px bg-line" />
                <span
                  className="absolute inset-y-0 rounded-full bg-bar-user"
                  style={v >= 0 ? { left: "50%", width: `${v / 2}%` } : { right: "50%", width: `${-v / 2}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
      {full ? (
        <>
          <div className="mt-5 flex flex-col gap-2 text-sm leading-relaxed text-fg-secondary" data-testid="narrative">
            {narrative(scores).map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <div className="mt-5" data-testid="principle-behavior">
            <p className="mb-2 text-xs uppercase tracking-wider text-fg-muted">Principle vs. Behavior</p>
            {contradictions.length === 0 ? (
              <p className="text-sm text-fg-muted">No quiet contradictions so far — what you believe and what you do line up.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {contradictions.map((c) => (
                  <li key={c.tensionId} className="rounded-xl border border-line bg-surface px-3 py-2.5 text-sm" data-testid="contradiction">
                    <p className="text-fg-muted">You believe</p>
                    <p className="text-fg">“{c.ideal.question.prompt}” — {c.ideal.answer}</p>
                    <p className="mt-1.5 text-fg-muted">…and you also said</p>
                    <p className="text-fg">“{c.behavior.question.prompt}” — {c.behavior.answer}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      ) : (
        <p className="mt-3 text-xs text-fg-muted">The full read and your Principle vs. Behavior mirror open at {NARRATIVE_UNLOCK_ANSWERS} answers.</p>
      )}
    </section>
  );
}
