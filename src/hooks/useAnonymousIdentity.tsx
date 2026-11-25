import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { identityService } from "@/services/identityService";
import type { AnonymousProfile } from "@/types/identity";

interface IdentityState {
  profile: AnonymousProfile | null;
  passphrase: string | null;
  ready: boolean;
  login(raw: string): Promise<{ ok: true } | { ok: false; error: string }>;
  startFresh(): Promise<void>;
  updateDemographics(d: AnonymousProfile["demographics"]): Promise<void>;
  refresh(): Promise<void>;
}

const Ctx = createContext<IdentityState | null>(null);

/** Silently creates/restores the anonymous session after mount; UI never waits on it to paint. */
export function IdentityProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<AnonymousProfile | null>(null);
  const [passphrase, setPassphrase] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const s = await identityService.getOrCreateSession();
    setProfile(s.profile);
    setPassphrase(s.passphrase);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo<IdentityState>(
    () => ({
      profile,
      passphrase,
      ready: profile !== null,
      refresh,
      async login(raw) {
        const res = await identityService.loginWithPassphrase(raw);
        if ("error" in res) return { ok: false, error: res.error };
        await refresh();
        return { ok: true };
      },
      async startFresh() {
        const s = await identityService.createFreshSession();
        setProfile(s.profile);
        setPassphrase(s.passphrase);
      },
      async updateDemographics(d) {
        setProfile(await identityService.updateDemographics(d));
      },
    }),
    [profile, passphrase, refresh],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAnonymousIdentity(): IdentityState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAnonymousIdentity must be used inside IdentityProvider");
  return v;
}
