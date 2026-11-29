import type { NotificationEnvironment, NotificationStatus } from "@/types/notifications";

export function notificationStatus(env: NotificationEnvironment): NotificationStatus {
  // iOS only exposes web push to Home Screen apps, so a Safari tab must be installed first.
  if (env.isIos && !env.standalone) return "requires-ios-install";
  if (!env.hasServiceWorker || !env.hasNotification) return "unsupported";
  return env.permission;
}
