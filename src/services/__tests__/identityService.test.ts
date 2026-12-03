import { beforeEach, describe, expect, it } from "vitest";
import { WORDLIST } from "@/data/wordlist";
import { clearAllAppData, getStore } from "@/platform/storage";
import {
  LOGIN_ERROR,
  generateHandle,
  generatePassphrase,
  getActiveAccount,
  identityService as ids,
} from "@/services/identityService";

beforeEach(() => {
  clearAllAppData();
});

describe("passphrase normalization", () => {
  it("collapses spaces, commas and hyphens and lowercases", () => {
    expect(ids.normalizePassphrase("  Velvet Harbor  citrus-lantern echo ")).toBe(
      "velvet-harbor-citrus-lantern-echo",
    );
    expect(ids.normalizePassphrase("velvet,harbor, citrus--lantern - ECHO")).toBe(
      "velvet-harbor-citrus-lantern-echo",
    );
  });
});

describe("generation", () => {
  it("wordlist has at least 256 unique lowercase words", () => {
    expect(new Set(WORDLIST).size).toBeGreaterThanOrEqual(256);
    expect(WORDLIST.every((w) => /^[a-z]+$/.test(w))).toBe(true);
  });
  it("passphrase is 5 wordlist words joined by hyphens", () => {
    const words = generatePassphrase().split("-");
    expect(words).toHaveLength(5);
    expect(words.every((w) => WORDLIST.includes(w))).toBe(true);
  });
  it("handle is adjective-noun-nn", () => {
    expect(generateHandle()).toMatch(/^[a-z]+-[a-z]+-\d{2}$/);
  });
});

describe("sessions", () => {
  it("creates a session silently, then reuses it after reload", async () => {
    const first = await ids.getOrCreateSession();
    expect(first.isNew).toBe(true);
    const again = await ids.getOrCreateSession();
    expect(again.isNew).toBe(false);
    expect(again.profile.id).toBe(first.profile.id);
  });

  it("stores no email, phone, password or fingerprint fields", async () => {
    const { profile } = await ids.getOrCreateSession();
    expect(Object.keys(profile).sort()).toEqual(["createdAt", "handle", "id"]);
  });

  it("logs in with a messy-but-valid passphrase", async () => {
    const a = await ids.getOrCreateSession();
    await ids.createFreshSession();
    const messy = "  " + a.passphrase.toUpperCase().split("-").join(" ,  ") + " ";
    const res = await ids.loginWithPassphrase(messy);
    expect("profile" in res && res.profile.id).toBe(a.profile.id);
    expect(getActiveAccount()?.profile.id).toBe(a.profile.id);
  });

  it("rejects unknown passphrases with the quiet error", async () => {
    await ids.getOrCreateSession();
    expect(await ids.loginWithPassphrase("nope nope nope nope nope")).toEqual({ error: LOGIN_ERROR });
    expect(await ids.loginWithPassphrase("   ")).toEqual({ error: LOGIN_ERROR });
  });

  it("fresh session switches identity but keeps the old one restorable", async () => {
    const a = await ids.getOrCreateSession();
    const b = await ids.createFreshSession();
    expect(b.profile.id).not.toBe(a.profile.id);
    expect((await ids.getOrCreateSession()).profile.id).toBe(b.profile.id);
    const back = await ids.loginWithPassphrase(a.passphrase);
    expect("profile" in back && back.profile.id).toBe(a.profile.id);
  });

  it("demographics update only the active profile", async () => {
    const a = await ids.getOrCreateSession();
    await ids.updateDemographics({ age_bracket: 2 });
    const updated = await ids.updateDemographics({ income_relative: 4 });
    expect(updated.demographics).toEqual({ age_bracket: 2, income_relative: 4 });
    await ids.createFreshSession();
    expect((await ids.getOrCreateSession()).profile.demographics).toBeUndefined();
    await ids.loginWithPassphrase(a.passphrase);
    expect((await ids.getOrCreateSession()).profile.demographics).toEqual({ age_bracket: 2, income_relative: 4 });
  });

  it("vault never stores the passphrase as the index key", async () => {
    const a = await ids.getOrCreateSession();
    const raw = getStore().get("aqa.identity.vault.v1") ?? "";
    const vault = JSON.parse(raw) as { accounts: Record<string, unknown> };
    expect(Object.keys(vault.accounts)).not.toContain(a.passphrase);
    expect(Object.keys(vault.accounts)[0]).toMatch(/^[0-9a-f]{64}$/);
  });
});
