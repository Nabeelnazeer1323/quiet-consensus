/** Single guarded PWA adapter: user-initiated installation and refresh only. */
import { installGuideFor, shouldCheckUpdate } from "@/domain/pwa";
import { reloadCurrentApp } from "@/platform/download";
import type { InstallGuide } from "@/types/pwa";

const SW_PATH = "/sw.js";
let started = false;
let updateReady = false;
let refreshing = false;
let blockedByApp = true;
let cleanupReady = false;
let updateSW: ((reloadPage?: boolean) => Promise<void>) | undefined;

export function setRefreshBlocked(blocked: boolean): void { blockedByApp = blocked; }

export function requestAppRefresh(): boolean {
  if (!updateReady || refreshing || blockedByApp || document.querySelector('[role="dialog"], [role="alertdialog"], [data-state="calibrating"]')) return false;
  refreshing = true;
  if (cleanupReady) reloadCurrentApp();
  else void updateSW?.(true).catch(() => { refreshing = false; });
  return true;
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
  try { inIframe = window.self !== window.top; } catch { /* Cross-origin parent. */ }
  if (!import.meta.env.PROD || inIframe || isSwBlockedHost(window.location.hostname.toLowerCase()) || new URLSearchParams(window.location.search).get("sw") === "off") {
    void unregisterAppSw().catch(() => {});
    return;
  }
  if (started) return;
  started = true;
  navigator.serviceWorker.addEventListener("message", (event: MessageEvent) => {
    if (event.data?.type !== "MIRROR_CACHE_CLEARED") return;
    cleanupReady = true;
    updateReady = true;
    onUpdate(true);
  });
  void import("virtual:pwa-register").then(({ registerSW }) => {
    let lastCheck: number | null = null;
    updateSW = registerSW({
      immediate: true,
      onNeedRefresh() { updateReady = true; onUpdate(true); },
      onRegisteredSW(_url, registration) {
        if (!registration) return;
        const check = () => {
          const now = Date.now();
          if (document.visibilityState !== "visible" || !navigator.onLine || !shouldCheckUpdate(now, lastCheck)) return;
          lastCheck = now;
          void registration.update().catch(() => {});
        };
        document.addEventListener("visibilitychange", check);
        check();
      },
      onRegisterError() { started = false; },
    });
  }).catch(() => { started = false; });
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
