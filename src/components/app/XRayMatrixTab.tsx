import { useState } from "react";
import { Lock } from "lucide-react";
import { useAnonymousIdentity } from "@/hooks/useAnonymousIdentity";
import { cn } from "@/lib/utils";
import { XRAY_DIMENSIONS, buildXRayRows, lockedCopy } from "@/domain/xray";
import type { DemographicDimension, Distribution, Question } from "@/types/domain";

const SEGMENT_TONES = ["bg-bar-fill", "bg-bar-fill/60", "bg-bar-fill/35", "bg-bar-fill/20"];

function SplitBar({ question, dist, myOptionId }: { question: Question; dist: Distribution; myOptionId: string }) {
  return (
    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-bar-track">
      {question.options.map((o, i) => (
        <span
          key={o.id}
          className={o.id === myOptionId ? "bg-bar-user" : SEGMENT_TONES[i % SEGMENT_TONES.length]}
          style={{ width: `${dist[o.id] ?? 0}%` }}
        />
      ))}
    </div>
  );
}

export function XRayMatrixTab({ question, myOptionId }: { question: Question; myOptionId: string }) {
  const { profile } = useAnonymousIdentity();
  const [dim, setDim] = useState<DemographicDimension>("age");
  const rows = buildXRayRows(question, dim, myOptionId, profile?.demographics);
  const myLabel = question.options.find((o) => o.id === myOptionId)?.label ?? "";

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8" data-testid="xray">
      <div role="toolbar" aria-label="Breakdown" className="mb-4 flex gap-2 overflow-x-auto scrollbar-none">
        {XRAY_DIMENSIONS.map((d) => (
          <button
            key={d.id}
            aria-pressed={dim === d.id}
            onClick={() => setDim(d.id)}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1 text-[13px]",
              dim === d.id ? "border-line-active bg-elevated text-fg" : "border-line text-fg-muted",
            )}
          >
            {d.label}
          </button>
        ))}
      </div>

      <p className="mb-3 text-xs text-fg-muted">
        Share who picked <span className="text-fg">{myLabel}</span> (your answer, highlighted).
      </p>

      <ul className="flex flex-col gap-3">
        <li className="flex flex-col gap-1.5" data-testid="xray-row">
          <div className="flex justify-between text-sm">
            <span className="text-fg">Everyone</span>
            <span className="font-data text-fg-secondary">{Math.round(question.distribution[myOptionId] ?? 0)}%</span>
          </div>
          <SplitBar question={question} dist={question.distribution} myOptionId={myOptionId} />
        </li>
        {rows.map((r) =>
          r.kind === "locked" ? (
            <li key={r.label} className="flex flex-col gap-1 rounded-xl border border-dashed border-line px-3 py-2.5" data-testid="xray-locked">
              <span className="text-sm text-fg-secondary">
                {r.label} {r.isYou && <YouTag />}
              </span>
              <span className="flex items-center gap-1.5 text-xs text-fg-muted">
                <Lock className="size-3.5" strokeWidth={1.75} /> {lockedCopy(r.needed)}
              </span>
            </li>
          ) : (
            <li key={r.slice.label} className="flex flex-col gap-1.5" data-testid="xray-row">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="flex items-center gap-1.5 text-fg-secondary">
                  {r.slice.label} {r.isYou && <YouTag />}
                  {r.isMaxDivergence && (
                    <span className="rounded-full border border-anomaly/60 px-1.5 text-[11px] text-anomaly">Biggest split</span>
                  )}
                </span>
                <span className="font-data text-fg-secondary">{Math.round(r.slice.distribution[myOptionId] ?? 0)}%</span>
              </div>
              <SplitBar question={question} dist={r.slice.distribution} myOptionId={myOptionId} />
            </li>
          ),
        )}
        {rows.length === 0 && <li className="py-6 text-center text-sm text-fg-muted">Not enough data for this breakdown yet.</li>}
      </ul>
    </div>
  );
}

function YouTag() {
  return <span className="rounded-full bg-tint px-1.5 text-[11px] text-fg">You</span>;
}
