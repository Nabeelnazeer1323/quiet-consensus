import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { PEEK_IDLE_MS, PEEK_PX } from "@/domain/journeyCues";
import { useJourneyCues } from "@/hooks/useJourneyCues";
import { isTouchDevice, prefersReducedMotion } from "@/platform/device";
import { JourneyCuePill } from "./JourneyCuePill";
import { perceptionGapCopy } from "@/domain/calibration";
import { useAnonymousIdentity } from "@/hooks/useAnonymousIdentity";
import { useCalibrationPacing } from "@/hooks/useCalibrationPacing";
import { useVotes } from "@/hooks/useVotes";
import type { Question } from "@/types/domain";
import { QuestionCard } from "./QuestionCard";
import { EndOfBatchWorkshop } from "./EndOfBatchWorkshop";
import { getFocusDeckState, shouldShowIntro } from "@/domain/focusDeck";
import { FocusReviewHeroCard } from "./FocusReviewHeroCard";
import { FocusReviewEndCard } from "./FocusReviewEndCard";
import { FocusIntroCard } from "./FocusIntroCard";
import { plotTwistFor } from "@/domain/plotTwist";
import { pctExcludingEscape } from "@/domain/stealthProfile";

/**
 * Snap feed of questions this persona hadn't answered when the deck opened.
 * Once every question is answered it becomes review mode: completion card at index 0,
 * the whole batch revealed below, and a back-to-top card at the end.
 * Cards answered during the session stay revealed in place; previously answered ones
 * live in Stream (prevents cherry-picking). Parent keys this by profile id.
 * Calibration pacing counts Focus answers only.
 */
export function FocusFeed({
  questions,
  onOpenAnalysis,
  onSuggest,
  onBrowseTrending,
  onOpenMirror,
}: {
  questions: Question[];
  onOpenAnalysis: (id: string) => void;
  onSuggest: () => void;
  onBrowseTrending: () => void;
  onOpenMirror: () => void;
}) {
  const { votes, vote, recordCalibrationGuess, lockChange } = useVotes();
  const { profile } = useAnonymousIdentity();
  const pacing = useCalibrationPacing(profile!.id);
  // Snapshot at mount (answering never removes a card mid-reveal); replaced only by explicit switches below.
  const [snap, setSnap] = useState(() => getFocusDeckState(questions, new Set(Object.keys(votes))));
  const { deck } = snap;
  const review = snap.mode === "review";
  const live = useMemo(() => getFocusDeckState(questions, new Set(Object.keys(votes))), [questions, votes]);
  const [scrollTopTick, setScrollTopTick] = useState(0);
  // Decided once per mount so Card #0 never vanishes mid-session (no scroll jump).
  const [showIntro] = useState(() => shouldShowIntro(Object.keys(votes).length));
  const [calibrating, setCalibrating] = useState<string | null>(null);
  const { cue, flags, markDone, setOverlay, setIntroSeen } = useJourneyCues();
  useEffect(() => setIntroSeen(showIntro), [showIntro, setIntroSeen]);
  // The calibration guess holds attention like a sheet: no cue on top of it.
  useEffect(() => setOverlay("calibration", calibrating !== null), [calibrating, setOverlay]);
  const feedRef = useRef<HTMLDivElement>(null);
  const peeked = useRef(false);
  const [touch, setTouch] = useState(true);
  useEffect(() => setTouch(isTouchDevice()), []);
  const nextCue = cue === "nextQuestion" && !review;
  const [lastVoted, setLastVoted] = useState<string | null>(null);

  /** Top of the first question card (after Card #0 when it's shown). */
  const firstQuestionTop = () => (showIntro || review ? ((feedRef.current?.children[1] as HTMLElement | undefined)?.offsetTop ?? 0) : 0);

  /** Smoothly scroll to the snap item after the one currently in view. Shared by Card #0 and the next-question cue. */
  const scrollToNextCard = () => {
    const el = feedRef.current;
    if (!el) return;
    const items = Array.from(el.children) as HTMLElement[];
    const next = items.find((c) => c.offsetTop > el.scrollTop + 4);
    el.scrollTo?.({ top: next?.offsetTop ?? el.scrollTop + el.clientHeight, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  const scrollToTop = () => {
    feedRef.current?.scrollTo?.({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  /** Swap the snapshot for the live deck (review <-> active) and land on its first slot. */
  const switchToLive = () => {
    lockChange();
    setSnap(live);
    setScrollTopTick((t) => t + 1);
  };
  useEffect(() => {
    if (scrollTopTick) feedRef.current?.scrollTo?.({ top: 0, behavior: "auto" });
  }, [scrollTopTick]);
  const newQuestionReady = review && live.mode === "active";

  // Moving past the first question retires the "next question" cue for good.
  const onScroll = () => {
    const el = feedRef.current;
    if (!el || flags.hasAdvancedFocusCard) return;
    if (el.scrollTop - firstQuestionTop() >= el.clientHeight * 0.5) markDone("hasAdvancedFocusCard");
  };

  // One gentle peek toward the next card after a short idle; any touch, wheel or key cancels it.
  useEffect(() => {
    // Anyone who swiped past Card #0 already knows the gesture: no peek.
    if (!nextCue || showIntro || peeked.current || prefersReducedMotion()) return;
    const el = feedRef.current;
    if (!el) return;
    let back: ReturnType<typeof setTimeout> | undefined;
    const restore = () => {
      el.style.scrollSnapType = "";
    };
    const cancel = () => {
      clearTimeout(start);
      window.removeEventListener("pointerdown", cancel);
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("keydown", cancel);
    };
    const start = setTimeout(() => {
      cancel();
      if (el.scrollTop > 4) return;
      peeked.current = true;
      el.style.scrollSnapType = "none";
      el.scrollTo?.({ top: PEEK_PX, behavior: "smooth" });
      back = setTimeout(() => {
        el.scrollTo?.({ top: 0, behavior: "smooth" });
        setTimeout(restore, 450);
      }, 420);
    }, PEEK_IDLE_MS);
    window.addEventListener("pointerdown", cancel, { passive: true });
    window.addEventListener("wheel", cancel, { passive: true });
    window.addEventListener("keydown", cancel);
    return () => {
      cancel();
      if (back) clearTimeout(back);
    };
  }, [nextCue]);

  const handleVote = (q: Question, optionId: string, dwellMs: number) => {
    if (votes[q.id] || calibrating === q.id) return;
    if (pacing.onAnswered(q, optionId)) setCalibrating(q.id);
    setLastVoted(q.id);
    void vote(q.id, optionId, { dwellMs });
  };

  return (
    <div className="relative h-full">
    <div ref={feedRef} onScroll={onScroll} className="h-full snap-y snap-mandatory overflow-y-scroll overscroll-contain scrollbar-none" data-testid="focus-feed">
      {showIntro && !review && <FocusIntroCard touch={touch} onBegin={scrollToNextCard} />}
      {review && (
        <FocusReviewHeroCard total={deck.length} touch={touch} onReview={scrollToNextCard} onAsk={onSuggest} onOpenMirror={onOpenMirror} />
      )}
      {deck.map((q, i) => {
        const optionId = votes[q.id]?.optionId;
        const rec = pacing.results[q.id];
        return (
            <QuestionCard
              key={q.id}
              question={q}
              votedOptionId={optionId}
              onVote={(o, d) => handleVote(q, o, d)}
              fact={plotTwistFor(q, optionId, profile?.demographics)}
              calibrating={calibrating === q.id}
              onCalibrate={(g) => {
                pacing.record(q.id, g, optionId ? pctExcludingEscape(q, optionId) : 0);
                void recordCalibrationGuess(q.id, g);
                setCalibrating(null);
              }}
              onOpenAnalysis={() => onOpenAnalysis(q.id)}
              perceptionGap={rec?.guess ? perceptionGapCopy(rec.guess, rec.actualPct) : undefined}
              showPerspectivesCue={cue === "perspectives" && lastVoted === q.id}
              reserveCueSpace={nextCue && i === 0}
            />
        );
      })}
      {review ? (
        <FocusReviewEndCard onBackToTop={scrollToTop} onBrowseStream={onBrowseTrending} />
      ) : (
        <EndOfBatchWorkshop
          onSuggest={onSuggest}
          onBrowseTrending={onBrowseTrending}
          onReviewAll={live.mode === "review" ? switchToLive : undefined}
        />
      )}
    </div>
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center pb-[max(env(safe-area-inset-bottom),1rem)]">
      <AnimatePresence>
        {newQuestionReady && (
          <JourneyCuePill testId="cue-new-question" icon="up" onClick={switchToLive}>
            New question ready
          </JourneyCuePill>
        )}
        {nextCue && (
          <JourneyCuePill
            testId="cue-next-question"
            icon="up"
            onClick={() => {
              scrollToNextCard();
              markDone("hasAdvancedFocusCard");
            }}
          >
            {touch ? "Swipe up for next question" : "Scroll or tap for next question"}
          </JourneyCuePill>
        )}
      </AnimatePresence>
    </div>
    </div>
  );
}
