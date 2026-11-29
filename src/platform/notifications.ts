/** Browser notification adapter. Capacitor builds replace this file; screens never touch the APIs. */
import { notificationStatus } from "@/domain/notifications";
import { readyRegistration } from "@/platform/pwa";
import type { NotificationStatus } from "@/types/notifications";
import { NOTIFICATION_BADGE, NOTIFICATION_ICON } from "@/sw/worker";

export function getNotificationStatus(): NotificationStatus {
  if (typeof window === "undefined") return "unsupported";
  const ua = navigator.userAgent;
  const isIos = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  return notificationStatus({
    hasServiceWorker: "serviceWorker" in navigator,
    hasNotification: "Notification" in window,
    hasPushManager: "PushManager" in window,
    isIos,
    standalone: window.matchMedia("(display-mode: standalone)").matches || ("standalone" in navigator && navigator.standalone === true),
    permission: "Notification" in window ? Notification.permission : "default",
  });
}

function urlBase64ToBytes(base64: string): Uint8Array<ArrayBuffer> {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

/** Call only from a direct button tap: never on page load. */
export async function requestNotificationPermission(): Promise<NotificationStatus> {
  const status = getNotificationStatus();
  if (status !== "default" && status !== "granted") return status;
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return getNotificationStatus();
  const key = import.meta.env["VITE_VAPID_PUBLIC_KEY"] as string | undefined;
  if (key && "PushManager" in window) {
    try {
      const registration = await readyRegistration();
      const subscription = registration
        ? (await registration.pushManager.getSubscription()) ?? (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToBytes(key) }))
        : null;
      // Phase 2: send subscription.toJSON() to Supabase (per persona) so the server can push.
      void subscription;
    } catch { /* Permission stays granted; push subscription retried on next tap. */ }
  }
  return getNotificationStatus();
}

export async function sendLocalTestNotification(): Promise<boolean> {
  const registration = await readyRegistration();
  if (!registration) return false;
  await registration.showNotification("Mirror", {
    body: "Notifications are on. New questions will appear like this.",
    icon: NOTIFICATION_ICON,
    badge: NOTIFICATION_BADGE,
    data: { url: "/" },
  });
  return true;
}
