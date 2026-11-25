/**
 * Silent anonymous identity + local passphrase vault.
 *
 * Rules:
 *  - NO email, phone, user-chosen username, traditional password, or device/browser
 *    fingerprinting. The 5-word passphrase is the sole credential.
 *  - ALL session reads/writes live in this file. Nothing else may touch the vault keys.
 *
 * MVP caveats (do not ship as-is):
 *  - The vault keeps passphrases in plaintext localStorage so the Profile sheet can
 *    reveal them, and indexes accounts by an unsalted SHA-256 hash. This is a mock
 *    account index, not secure credential storage. Production: server-side keyed
 *    derivation/HMAC + rate limiting; never store recoverable passphrases.
 *  - 5 words from a 256-word list ≈ 40 bits. Switch WORDLIST to EFF Large before launch.
 */
import { HANDLE_ADJECTIVES, HANDLE_NOUNS } from "@/data/handleWords";
import { WORDLIST } from "@/data/wordlist";
import { readJSON, writeJSON } from "@/platform/storage";
import { securePick, secureRandomInt, sha256Hex, uuid } from "@/platform/random";
import type { AnonymousProfile, IdentityService } from "@/types/identity";

export type { AnonymousProfile, IdentityService } from "@/types/identity";

export const PASSPHRASE_WORDS = 5;
export const LOGIN_ERROR = "Passphrase not recognized. Check spelling and word order.";

interface VaultAccount {
  profile: AnonymousProfile;
  passphrase: string;
}
interface Vault {
  /** Keyed by sha256(normalizedPassphrase). */
  accounts: Record<string, VaultAccount>;
  activeSessionId: string | null;
}

const VAULT_KEY = "identity.vault.v1";

// ───────────────────────────────────────────────────────────────────────────
// PHASE 2 BACKEND SWAP POINT — session persistence
// Safari/Brave wipe script-writable storage after 7 days of inactivity. In Phase 2,
// replace loadVault/saveVault's "activeSessionId" persistence with a first-party
// `HttpOnly; Secure; SameSite=Lax` session cookie set by the server, and replace
// the accounts map with server-side lookup (loginWithPassphrase → RPC).
// ───────────────────────────────────────────────────────────────────────────
function loadVault(): Vault {
  return readJSON<Vault>(VAULT_KEY, { accounts: {}, activeSessionId: null });
}
function saveVault(v: Vault): void {
  writeJSON(VAULT_KEY, v);
}

export function generateHandle(): string {
  const nn = String(secureRandomInt(100)).padStart(2, "0");
  return `${securePick(HANDLE_ADJECTIVES)}-${securePick(HANDLE_NOUNS)}-${nn}`;
}

export function generatePassphrase(): string {
  return Array.from({ length: PASSPHRASE_WORDS }, () => securePick(WORDLIST)).join("-");
}

export function normalizePassphrase(rawInput: string): string {
  return rawInput
    .trim()
    .toLowerCase()
    .replace(/[\s,\-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function findActive(v: Vault): [string, VaultAccount] | null {
  if (!v.activeSessionId) return null;
  const hit = Object.entries(v.accounts).find(([, a]) => a.profile.id === v.activeSessionId);
  return hit ?? null;
}

async function createAndActivate(): Promise<{ profile: AnonymousProfile; passphrase: string }> {
  const profile: AnonymousProfile = { id: uuid(), handle: generateHandle(), createdAt: new Date().toISOString() };
  const passphrase = generatePassphrase();
  const hash = await sha256Hex(passphrase);
  const v = loadVault();
  v.accounts[hash] = { profile, passphrase };
  v.activeSessionId = profile.id;
  saveVault(v);
  return { profile, passphrase };
}

/** Reads the active account synchronously (for UI that needs the passphrase to reveal). */
export function getActiveAccount(): VaultAccount | null {
  return findActive(loadVault())?.[1] ?? null;
}

export const identityService: IdentityService = {
  async getOrCreateSession() {
    const active = findActive(loadVault());
    if (active) return { profile: active[1].profile, passphrase: active[1].passphrase, isNew: false };
    return { ...(await createAndActivate()), isNew: true };
  },

  async loginWithPassphrase(rawInput) {
    const normalized = normalizePassphrase(rawInput);
    if (!normalized) return { error: LOGIN_ERROR };
    const hash = await sha256Hex(normalized);
    const v = loadVault();
    const acct = v.accounts[hash];
    if (!acct) return { error: LOGIN_ERROR };
    v.activeSessionId = acct.profile.id;
    saveVault(v);
    return { profile: acct.profile };
  },

  async createFreshSession() {
    // Previous account stays in the vault and remains restorable by passphrase.
    return createAndActivate();
  },

  async updateDemographics(demographics) {
    const v = loadVault();
    const active = findActive(v);
    if (!active) throw new Error("No active session");
    const [hash, acct] = active;
    const profile: AnonymousProfile = { ...acct.profile, demographics: { ...acct.profile.demographics, ...demographics } };
    v.accounts[hash] = { ...acct, profile };
    saveVault(v);
    return profile;
  },

  normalizePassphrase,
};
