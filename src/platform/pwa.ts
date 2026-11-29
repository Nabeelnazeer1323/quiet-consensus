/** Single guarded service-worker adapter: registers the push-only /sw.js and handles installation. */
import { installGuideFor, shouldCheckUpdate } from "@/domain/pwa";
import type { InstallGuide } from "@/types/pwa";

const SW_PATH = "/sw.js";
let started = false;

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
  try { inIframe = window.self !== window.top; } catch { /* Cross-origin parent. */ }
  if (!import.meta.env.PROD || inIframe || isSwBlockedHost(window.location.hostname.toLowerCase()) || new URLSearchParams(window.location.search).get("sw") === "off") {
    void unregisterAppSw().catch(() => {});
    return;
  }
  if (started) return;
  started = true;
  // Classic (non-module) worker so older Firefox versions can run it; never read from HTTP cache.
  void navigator.serviceWorker.register(SW_PATH, { scope: "/", updateViaCache: "none" }).then((registration) => {
    let lastCheck: number | null = null;
    const check = () => {
      const now = Date.now();
      if (document.visibilityState !== "visible" || !navigator.onLine || !shouldCheckUpdate(now, lastCheck)) return;
      lastCheck = now;
      void registration.update().catch(() => {});
    };
    document.addEventListener("visibilitychange", check);
    check();
  }).catch(() => { started = false; });
}

/** Resolves to the active registration, or null where the worker is not allowed (preview, dev). */
export async function readyRegistration(timeoutMs = 4000): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return null;
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs));
  return Promise.race([navigator.serviceWorker.ready, timeout]);
}

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}
export interface InstallState { installed: boolean; canPrompt: boolean; guide: InstallGuide }
let promptEvent: InstallPromptEvent | null = null;

export function observeInstall(onChange: (state: InstallState) => void): () => void {
  const media = window.matchMedia("(display-mode: standalone)");
  const read = () => onChange({
    installed: media.matches || ("standalone" in navigator && navigator.standalone === true),
    canPrompt: promptEvent !== null,
    guide: installGuideFor(navigator.userAgent, /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1),
  });
  const beforePrompt = (event: Event) => {
    // Suppress the automatic browser banner; never call prompt until tapped.
    event.preventDefault();
    promptEvent = event as InstallPromptEvent;
    read();
  };
  const installed = () => {
    promptEvent = null;
    onChange({ installed: true, canPrompt: false, guide: installGuideFor(navigator.userAgent) });
  };
  window.addEventListener("beforeinstallprompt", beforePrompt);
  window.addEventListener("appinstalled", installed);
  media.addEventListener("change", read);
  read();
  return () => {
    window.removeEventListener("beforeinstallprompt", beforePrompt);
    window.removeEventListener("appinstalled", installed);
    media.removeEventListener("change", read);
  };
}

export async function promptInstall(): Promise<"accepted" | "dismissed" | "guide"> {
  const event = promptEvent;
  if (!event) return "guide";
  promptEvent = null;
  try {
    await event.prompt();
    return (await event.userChoice).outcome;
  } catch { return "guide"; }
}
