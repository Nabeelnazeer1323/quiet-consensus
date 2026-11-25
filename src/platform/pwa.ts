/**
 * The ONLY service-worker registrar (offline support). Refuses — and cleans up — in dev,
 * iframes, Lovable preview hosts and with ?sw=off. A native Capacitor build skips this entirely.
 */
const SW_PATH = "/sw.js";

export function isSwBlockedHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  const first = h.split(".")[0] ?? "";
  const lovableFamily = /\.(lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(h);
  if (lovableFamily && /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(first)) return true;
  if (lovableFamily && /^project--.+-dev$/.test(first)) return true;
  return [/(^|\.)lovableproject\.com$/, /(^|\.)lovableproject-dev\.com$/, /(^|\.)beta\.lovable\.dev$/].some((r) => r.test(h));
}

async function unregisterAppSw() {
  const regs = await navigator.serviceWorker.getRegistrations();
  await Promise.all(regs.filter((r) => r.active?.scriptURL.endsWith(SW_PATH) || r.installing?.scriptURL.endsWith(SW_PATH) || r.waiting?.scriptURL.endsWith(SW_PATH)).map((r) => r.unregister()));
}

export function registerServiceWorker(): void {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  let inIframe = true;
  try {
    inIframe = window.self !== window.top;
  } catch {
    /* cross-origin parent → iframe */
  }
  const blocked =
    !import.meta.env.PROD || inIframe || isSwBlockedHost(window.location.hostname) || new URLSearchParams(window.location.search).get("sw") === "off";
  if (blocked) {
    void unregisterAppSw().catch(() => {});
    return;
  }
  void navigator.serviceWorker.register(SW_PATH, { scope: "/" }).catch(() => {});
}
