import { describe, expect, it } from "vitest";
import { notificationStatus } from "@/domain/notifications";

const base = { hasServiceWorker: true, hasNotification: true, hasPushManager: true, isIos: false, standalone: false, permission: "default" as const };
describe("notification capability", () => {
  it("asks iOS Safari tabs to install first", () => {
    expect(notificationStatus({ ...base, isIos: true })).toBe("requires-ios-install");
    expect(notificationStatus({ ...base, isIos: true, standalone: true, permission: "granted" })).toBe("granted");
  });
  it("reports unsupported browsers and the current permission", () => {
    expect(notificationStatus({ ...base, hasNotification: false })).toBe("unsupported");
    expect(notificationStatus({ ...base, permission: "denied" })).toBe("denied");
    expect(notificationStatus(base)).toBe("default");
  });
});
