import { useCallback, useEffect, useRef, useState } from "react";
import { CHANGE_UI_WINDOW_MS } from "@/domain/voteChange";
import { useVotes } from "./useVotes";
import { useJourneyCues } from "./useJourneyCues";

const FADE_MS = 400;

/**
 * Grace-window state for one card's "Wrong tap? Change" option.
 * The 7s timer pauses while the user is picking, and resumes with the time left on cancel.
 */
export function useVoteChange(questionId: string) {
  const { votes, canOfferChange, lockChange, changeVote } = useVotes();
  const open = canOfferChange(questionId);
  const [changing, setChanging] = useState(false);
  const [fading, setFading] = useState(false);
  const remaining = useRef(CHANGE_UI_WINDOW_MS);
  const { setOverlay } = useJourneyCues();
  const editing = open && changing;
  useEffect(() => {
    setOverlay(`vote-change:${questionId}`, editing);
    return () => setOverlay(`vote-change:${questionId}`, false);
  }, [editing, questionId, setOverlay]);

  useEffect(() => {
    if (!open) {
      setChanging(false);
      setFading(false);
      remaining.current = CHANGE_UI_WINDOW_MS;
      return;
    }
    if (changing) return;
    const started = Date.now();
    const left = remaining.current;
    const fade = setTimeout(() => setFading(true), Math.max(0, left - FADE_MS));
    const end = setTimeout(() => lockChange(questionId), left);
    return () => {
      clearTimeout(fade);
      clearTimeout(end);
      remaining.current = Math.max(0, left - (Date.now() - started));
    };
  }, [open, changing, questionId, lockChange]);

  const start = useCallback(() => {
    setFading(false);
    setChanging(true);
  }, []);
  const cancel = useCallback(() => setChanging(false), []);
  const pick = useCallback(
    async (optionId: string) => {
      const status = await changeVote(questionId, optionId);
      setChanging(false);
      return status;
    },
    [changeVote, questionId],
  );

  const lock = useCallback(() => lockChange(questionId), [lockChange, questionId]);
  return { open, changing: open && changing, fading, originalOptionId: votes[questionId]?.optionId, start, cancel, pick, lock };
}
