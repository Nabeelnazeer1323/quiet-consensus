export type NotificationStatus = "unsupported" | "requires-ios-install" | "default" | "granted" | "denied";

export interface NotificationEnvironment {
  hasServiceWorker: boolean;
  hasNotification: boolean;
  hasPushManager: boolean;
  isIos: boolean;
  standalone: boolean;
  permission: "default" | "granted" | "denied";
}
