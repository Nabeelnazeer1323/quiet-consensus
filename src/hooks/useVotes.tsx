import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { haptics } from "@/platform/haptics";
import { voteService, type VoteMap } from "@/services/voteService";
import { useAnonymousIdentity } from "./useAnonymousIdentity";

interface VotesState {
  votes: VoteMap;
  ready: boolean;
  saving: boolean;
  vote(questionId: string, optionId: string): Promise<void>;
}

const Ctx = createContext<VotesState | null>(null);

/** Single source of vote truth shared by Focus and Stream; reloads when the persona switches. */
export function VotesProvider({ children }: { children: ReactNode }) {
  const { profile } = useAnonymousIdentity();
  const pid = profile?.id ?? null;
  const [state, setState] = useState<{ pid: string | null; votes: VoteMap }>({ pid: null, votes: {} });
  const pending = useRef(new Set<string>());
  const [savingCount, setSavingCount] = useState(0);

  useEffect(() => {
    if (!pid) return;
    let alive = true;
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
      } finally {
        pending.current.delete(questionId);
        setSavingCount((count) => count - 1);
      }
    },
    [pid, state.votes],
  );

  const value = useMemo(
    () => ({ votes: state.pid === pid ? state.votes : {}, ready: !!pid && state.pid === pid, saving: savingCount > 0, vote }),
    [state, pid, vote, savingCount],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useVotes(): VotesState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useVotes must be used inside VotesProvider");
  return v;
}
