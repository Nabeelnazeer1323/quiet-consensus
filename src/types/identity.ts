import type { DemographicProfile } from "./domain";

export interface AnonymousProfile {
  id: string;
  handle: string;
  createdAt: string;
  /** Filled silently by Stealth Profile cards; editable in Settings → Your Context. */
  demographics?: DemographicProfile;
}

export interface IdentityService {
  getOrCreateSession(): Promise<{ profile: AnonymousProfile; passphrase: string; isNew: boolean }>;
  loginWithPassphrase(rawInput: string): Promise<{ profile: AnonymousProfile } | { error: string }>;
  createFreshSession(): Promise<{ profile: AnonymousProfile; passphrase: string }>;
  updateDemographics(demographics: AnonymousProfile["demographics"]): Promise<AnonymousProfile>;
  normalizePassphrase(rawInput: string): string;
}
