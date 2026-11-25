export interface AnonymousProfile {
  id: string;
  handle: string;
  createdAt: string;
  demographics?: {
    ageBracket?: string;
    field?: string;
  };
}

export interface IdentityService {
  getOrCreateSession(): Promise<{ profile: AnonymousProfile; passphrase: string; isNew: boolean }>;
  loginWithPassphrase(rawInput: string): Promise<{ profile: AnonymousProfile } | { error: string }>;
  createFreshSession(): Promise<{ profile: AnonymousProfile; passphrase: string }>;
  updateDemographics(demographics: AnonymousProfile["demographics"]): Promise<AnonymousProfile>;
  normalizePassphrase(rawInput: string): string;
}
