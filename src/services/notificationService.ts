import { getNotificationStatus, requestNotificationPermission, sendLocalTestNotification } from "@/platform/notifications";

/** Native wrappers swap the platform adapter, not the screens. */
export const notificationService = {
  status: getNotificationStatus,
  enable: requestNotificationPermission,
  sendTest: sendLocalTestNotification,
};
