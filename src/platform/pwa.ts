/**
 * The ONLY service-worker registrar (offline support). Refuses — and cleans up — in dev,
 * iframes, Lovable preview hosts and with ?sw=off. A native Capacitor build skips this entirely.
 */
import { canAutoRefresh, REFRESH_IDLE_MS } from "@/domain/pwa";
import { reloadCurrentApp } from "@/platform/download";

const SW_PATH = "/sw.js";
let started = false;
let updateReady = false;
let controllingUpdate = false;
let requested = false;
let refreshing = false;
let blockedByApp = true;
let lastActivity = Date.now();
let timer: ReturnType<typeof setTimeout> | undefined;
let activateWaiting: (() => void) | undefined;
let notifyUpdate: (ready: boolean) => void = () => {};

export function setRefreshBlocked(blocked: boolean): void {
  blockedByApp = blocked;
  scheduleSafeRefresh();
}

function blocked(): boolean {
  return blockedByApp || !!document.querySelector('[role="dialog"], [role="alertdialog"], [data-state="calibrating"]');
}

function reloadOnce(): void {
  if (refreshing || !controllingUpdate || blocked()) return;
  refreshing = true;
  reloadCurrentApp();
}

/** Manual refresh is also blocked while a drawer, draft, or save is open. */
export function requestAppRefresh(): boolean {
  if (!updateReady || blocked()) return false;
  requested = true;
  if (controllingUpdate) reloadOnce();
  else activateWaiting?.();
  return true;
}

function scheduleSafeRefresh(): void {
  if (timer) clearTimeout(timer);
  if (!updateReady || typeof document === "undefined") return;
  if (canAutoRefresh({ background: document.hidden, idleMs: Date.now() - lastActivity, blocked: blocked() })) {
    requested = true;
    if (controllingUpdate) reloadOnce();
    else activateWaiting?.();
  } else if (document.hidden && !blocked()) {
    timer = setTimeout(scheduleSafeRefresh, Math.max(1, REFRESH_IDLE_MS - (Date.now() - lastActivity)));
  }
}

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

export function registerServiceWorker(onUpdate: (ready: boolean) => void = () => {}): void {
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
  notifyUpdate = onUpdate;
  if (started) return;
  started = true;
  const activity = () => {
    lastActivity = Date.now();
    scheduleSafeRefresh();
  };
  for (const event of ["pointerdown", "keydown", "input", "scroll"]) {
    window.addEventListener(event, activity, { passive: true, capture: true });
  }
  document.addEventListener("visibilitychange", scheduleSafeRefresh);

  // Workbox handles lifecycle events; no reload loops or release-version polling.
  void import("workbox-window").then(async ({ Workbox }) => {
    const worker = new Workbox(SW_PATH, { scope: "/", updateViaCache: "none" });
    activateWaiting = () => worker.messageSkipWaiting();
    const ready = () => {
      updateReady = true;
      notifyUpdate(true);
      scheduleSafeRefresh();
    };
    worker.addEventListener("waiting", ready);
    worker.addEventListener("controlling", (event) => {
      if (!event.isUpdate && !updateReady) return;
      controllingUpdate = true;
      ready();
      if (requested) reloadOnce();
    });
    const registration = await worker.register();
    if (!registration) return;
    const check = () => {
      if (!document.hidden && navigator.onLine) void worker.update().catch(() => {});
    };
    document.addEventListener("visibilitychange", check);
    window.addEventListener("online", check);
    check();
    // Seed the first SSR navigation after the generated worker controls the app.
    void worker.controlling.then(async () => {
      try {
        if (window.location.pathname.startsWith("/~oauth")) return;
        const cache = await caches.open(`workbox-runtime-${registration.scope}`);
        if (!(await cache.match(window.location.pathname))) await cache.add(window.location.pathname);
      } catch { /* Offline first-navigation caching is best effort. */ }
    });
  }).catch(() => { started = false; });
}
