import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { haptics } from "@/platform/haptics";
import { stealthUpdate } from "@/domain/stealthProfile";
import { questionService } from "@/services/questionService";
import { voteService, type VoteMap } from "@/services/voteService";
import type { CalibrationGuessValue } from "@/types/domain";
import { useAnonymousIdentity } from "./useAnonymousIdentity";

interface VotesState {
  votes: VoteMap;
  ready: boolean;
  saving: boolean;
  /** Casts a vote; stealth profile cards also write their value to the profile right away. */
  vote(questionId: string, optionId: string, meta?: { dwellMs?: number }): Promise<void>;
  recordCalibrationGuess(questionId: string, guess: CalibrationGuessValue | null): Promise<void>;
  /** One-time accidental-tap correction; resolves to the service status. */
  changeVote(questionId: string, optionId: string): Promise<"changed" | "noop" | "rejected">;
  /** True while the "Wrong tap? Change" option is still open for this question (session-only). */
  canOfferChange(questionId: string): boolean;
  /** Close the change option for good (navigated away, opened analysis, timer ran out). */
  lockChange(questionId?: string): void;
}

const Ctx = createContext<VotesState | null>(null);

/** Single source of vote truth shared by Focus and Stream; reloads when the persona switches. */
export function VotesProvider({ children }: { children: ReactNode }) {
  const { profile, updateDemographics } = useAnonymousIdentity();
  const demographicsRef = useRef(profile?.demographics);
  demographicsRef.current = profile?.demographics;
  const pid = profile?.id ?? null;
  const [state, setState] = useState<{ pid: string | null; votes: VoteMap }>({ pid: null, votes: {} });
  const pending = useRef(new Set<string>());
  const [savingCount, setSavingCount] = useState(0);
  // Questions voted this session whose change option is still open. Never stored.
  const [changeable, setChangeable] = useState<ReadonlySet<string>>(() => new Set());

  useEffect(() => {
    if (!pid) return;
    let alive = true;
    setChangeable(new Set());
    void voteService.listVotes(pid).then((votes) => alive && setState({ pid, votes }));
    return () => {
      alive = false;
    };
  }, [pid]);

  const syncStealth = useCallback(
    async (questionId: string, optionId: string) => {
      const q = await questionService.getQuestion(questionId);
      const patch = q ? stealthUpdate(q, optionId) : null;
      if (patch) await updateDemographics(patch);
    },
    [updateDemographics],
  );

  const vote = useCallback(
    async (questionId: string, optionId: string, meta?: { dwellMs?: number }) => {
      if (!pid || state.votes[questionId] || pending.current.has(questionId)) return;
      pending.current.add(questionId);
      setSavingCount((count) => count + 1);
      haptics.tap();
      try {
        // Snapshot first: a stealth card's own value only shows up on later votes.
        const v = await voteService.castVote(pid, questionId, optionId, {
          demographicSnapshot: { ...(demographicsRef.current ?? {}) },
          ...(meta?.dwellMs !== undefined ? { dwellMs: meta.dwellMs } : {}),
        });
        await syncStealth(questionId, v.optionId);
        setState((s) => (s.pid === pid ? { pid, votes: { ...s.votes, [questionId]: v } } : s));
        if (v.optionId === optionId) setChangeable((c) => new Set(c).add(questionId));
      } finally {
        pending.current.delete(questionId);
        setSavingCount((count) => count - 1);
      }
    },
    [pid, state.votes, syncStealth],
  );

  const lockChange = useCallback((questionId?: string) => {
    setChangeable((c) => {
      if (questionId === undefined) return c.size ? new Set() : c;
      if (!c.has(questionId)) return c;
      const next = new Set(c);
      next.delete(questionId);
      return next;
    });
  }, []);

  const changeVote = useCallback(
    async (questionId: string, optionId: string) => {
      if (!pid) return "rejected" as const;
      const res = await voteService.changeVote(pid, { questionId, newOptionId: optionId });
      if (res.status === "noop") return res.status;
      lockChange(questionId);
      const v = res.vote;
      if (v) setState((s) => (s.pid === pid ? { pid, votes: { ...s.votes, [questionId]: v } } : s));
      if (res.status === "changed") {
        haptics.tap();
        await syncStealth(questionId, optionId);
      }
      return res.status;
    },
    [pid, lockChange, syncStealth],
  );

  const recordCalibrationGuess = useCallback(
    async (questionId: string, guess: CalibrationGuessValue | null) => {
      if (!pid) return;
      await voteService.setCalibrationGuess(pid, questionId, guess);
      setState((s) => {
        const cur = s.votes[questionId];
        return s.pid === pid && cur ? { pid, votes: { ...s.votes, [questionId]: { ...cur, calibrationGuess: guess } } } : s;
      });
    },
    [pid],
  );

  const canOfferChange = useCallback((questionId: string) => changeable.has(questionId), [changeable]);

  const value = useMemo(
    () => ({
      votes: state.pid === pid ? state.votes : {},
      ready: !!pid && state.pid === pid,
      saving: savingCount > 0,
      vote,
      recordCalibrationGuess,
      changeVote,
      canOfferChange,
      lockChange,
    }),
    [state, pid, vote, recordCalibrationGuess, savingCount, changeVote, canOfferChange, lockChange],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useVotes(): VotesState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useVotes must be used inside VotesProvider");
  return v;
}
