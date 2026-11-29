import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { haptics } from "@/platform/haptics";
import { voteService, type VoteMap } from "@/services/voteService";
import { useAnonymousIdentity } from "./useAnonymousIdentity";

interface VotesState {
  votes: VoteMap;
  ready: boolean;
  saving: boolean;
  vote(questionId: string, optionId: string): Promise<void>;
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
  const { profile } = useAnonymousIdentity();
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

  const vote = useCallback(
    async (questionId: string, optionId: string) => {
      if (!pid || state.votes[questionId] || pending.current.has(questionId)) return;
      pending.current.add(questionId);
      setSavingCount((count) => count + 1);
      haptics.tap();
      try {
        const v = await voteService.castVote(pid, questionId, optionId);
        setState((s) => (s.pid === pid ? { pid, votes: { ...s.votes, [questionId]: v } } : s));
        if (v.optionId === optionId) setChangeable((c) => new Set(c).add(questionId));
      } finally {
        pending.current.delete(questionId);
        setSavingCount((count) => count - 1);
      }
    },
    [pid, state.votes],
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
      if (res.status === "changed") haptics.tap();
      return res.status;
    },
    [pid, lockChange],
  );

  const canOfferChange = useCallback((questionId: string) => changeable.has(questionId), [changeable]);

  const value = useMemo(
    () => ({
      votes: state.pid === pid ? state.votes : {},
      ready: !!pid && state.pid === pid,
      saving: savingCount > 0,
      vote,
      changeVote,
      canOfferChange,
      lockChange,
    }),
    [state, pid, vote, savingCount, changeVote, canOfferChange, lockChange],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useVotes(): VotesState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useVotes must be used inside VotesProvider");
  return v;
}
