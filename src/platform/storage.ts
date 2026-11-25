/**
 * Platform-neutral key/value storage. UI and services never touch localStorage
 * directly — a future Capacitor build swaps this adapter for @capacitor/preferences
 * (or secure storage) without touching screens or domain logic.
 */
export interface KeyValueStore {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
  keys(): string[];
}

const memory = new Map<string, string>();
const memoryStore: KeyValueStore = {
  get: (k) => memory.get(k) ?? null,
  set: (k, v) => void memory.set(k, v),
  remove: (k) => void memory.delete(k),
  keys: () => [...memory.keys()],
};

function browserStore(): KeyValueStore | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    const ls = window.localStorage;
    return {
      get: (k) => ls.getItem(k),
      set: (k, v) => ls.setItem(k, v),
      remove: (k) => ls.removeItem(k),
      keys: () => Array.from({ length: ls.length }, (_, i) => ls.key(i)).filter((k): k is string => !!k),
    };
  } catch {
    return null;
  }
}

/** All app keys share this prefix so "Clear All Local Data" can wipe exactly our state. */
export const APP_PREFIX = "aqa.";

export function getStore(): KeyValueStore {
  return browserStore() ?? memoryStore;
}

export function readJSON<T>(key: string, fallback: T): T {
  const raw = getStore().get(APP_PREFIX + key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown): void {
  getStore().set(APP_PREFIX + key, JSON.stringify(value));
}

export function removeKey(key: string): void {
  getStore().remove(APP_PREFIX + key);
}

/** Per-persona key: votes, comments, calibration etc. are isolated per anonymous profile. */
export function personaKey(profileId: string, name: string): string {
  return `persona.${profileId}.${name}`;
}

export function clearAllAppData(): void {
  const s = getStore();
  for (const k of s.keys()) if (k.startsWith(APP_PREFIX)) s.remove(k);
}
