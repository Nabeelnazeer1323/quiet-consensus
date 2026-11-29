/** Push-only service worker logic: no fetch handler and no Cache Storage writes. */
export const NOTIFICATION_ICON = "/icons/icon-192.png";
export const NOTIFICATION_BADGE = "/icons/badge-monochrome-96.png";

interface ExtendableEventLike { waitUntil(promise: Promise<unknown>): void }
interface PushEventLike extends ExtendableEventLike { data?: { json(): unknown } | null }
interface WindowClientLike { url: string; navigate?(url: string): Promise<unknown>; focus?(): Promise<unknown> }
interface NotificationClickLike extends ExtendableEventLike { notification: { close(): void; data?: { url?: string } } }
export interface WorkerScope {
  addEventListener(type: string, handler: (event: never) => void): void;
  skipWaiting(): Promise<void>;
  registration: { showNotification(title: string, options: Record<string, unknown>): Promise<void> };
  clients: {
    claim(): Promise<void>;
    matchAll(options: { type: "window"; includeUncontrolled?: boolean }): Promise<readonly WindowClientLike[]>;
    openWindow(url: string): Promise<unknown>;
  };
}
export interface CacheStorageLike { keys(): Promise<string[]>; delete(name: string): Promise<boolean> }

function readPayload(event: PushEventLike): { title: string; body: string; url: string } {
  let raw: unknown = {};
  try { raw = event.data?.json() ?? {}; } catch { raw = {}; }
  const p = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const text = (v: unknown, fallback: string) => (typeof v === "string" && v.trim() ? v : fallback);
  return { title: text(p["title"], "Mirror"), body: text(p["body"], ""), url: text(p["url"], "/") };
}

/** One-time rescue: wipe every legacy cache, then reload old pages only if anything was found. */
export async function activateRescue(scope: WorkerScope, caches: CacheStorageLike): Promise<void> {
  const keys = await caches.keys();
  await Promise.all(keys.map((key) => caches.delete(key)));
  await scope.clients.claim();
  if (keys.length === 0) return;
  const windows = await scope.clients.matchAll({ type: "window" });
  await Promise.allSettled(windows.map((client) => client.navigate?.(client.url)));
}

export function registerWorker(scope: WorkerScope, caches: CacheStorageLike): void {
  scope.addEventListener("install", () => { void scope.skipWaiting(); });
  scope.addEventListener("activate", (event: ExtendableEventLike) => event.waitUntil(activateRescue(scope, caches)));
  scope.addEventListener("push", (event: PushEventLike) => {
    const payload = readPayload(event);
    event.waitUntil(scope.registration.showNotification(payload.title, {
      body: payload.body, icon: NOTIFICATION_ICON, badge: NOTIFICATION_BADGE, data: { url: payload.url },
    }));
  });
  scope.addEventListener("notificationclick", (event: NotificationClickLike) => {
    event.notification.close();
    const url = event.notification.data?.url || "/";
    event.waitUntil((async () => {
      const windows = await scope.clients.matchAll({ type: "window", includeUncontrolled: true });
      const open = windows.find((client) => client.focus);
      if (open?.focus) { await open.focus(); return; }
      await scope.clients.openWindow(url);
    })());
  });
}
