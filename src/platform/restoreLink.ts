/**
 * Recovery deep link. Uses a #fragment (never ?query) so the passphrase is not sent in
 * HTTP requests / server logs. Read once on load, then scrubbed immediately.
 * Native: replace with Capacitor App URL-open listener.
 */
export const RESTORE_PREFIX = "#restore=";

export function buildRestoreUrl(origin: string, passphrase: string): string {
  return `${origin}/${RESTORE_PREFIX}${passphrase}`;
}

export function consumeRestoreFragment(): string | null {
  if (typeof window === "undefined") return null;
  const { hash, pathname, search } = window.location;
  if (!hash.startsWith(RESTORE_PREFIX)) return null;
  const value = decodeURIComponent(hash.slice(RESTORE_PREFIX.length));
  window.history.replaceState(null, "", pathname + search);
  return value || null;
}

export function currentOrigin(): string {
  return typeof window === "undefined" ? "" : window.location.origin;
}
