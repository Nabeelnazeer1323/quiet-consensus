import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { notificationService } from "@/services/notificationService";
import type { NotificationStatus } from "@/types/notifications";

const LABEL: Record<NotificationStatus, string> = {
  unsupported: "Not available in this browser",
  "requires-ios-install": "Add Mirror to your Home Screen to get notifications",
  default: "Off",
  granted: "Enabled",
  denied: "Blocked in browser settings",
};

export function NotificationControls() {
  const [status, setStatus] = useState<NotificationStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  useEffect(() => setStatus(notificationService.status()), []);
  if (!status) return null;
  return <div data-testid="notification-controls">
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
      <div className="min-w-0">
        <p className="text-sm text-fg">Notifications</p>
        <p className="text-xs text-fg-muted" data-testid="notification-status">{LABEL[status]}</p>
      </div>
      {status === "default" && <Button variant="outline" size="sm" disabled={busy} className="shrink-0 border-line bg-transparent text-fg-secondary" onClick={async () => {
        setBusy(true);
        try { setStatus(await notificationService.enable()); } finally { setBusy(false); }
      }}><Bell className="size-4" /> Enable notifications</Button>}
    </div>
    {status === "granted" && <Button variant="ghost" disabled={busy} className="mt-2 min-h-11 w-full justify-start px-0 text-fg-secondary hover:bg-tint" onClick={async () => {
      setBusy(true);
      try { setNote((await notificationService.sendTest()) ? null : "Test notifications work on the published app."); } finally { setBusy(false); }
    }}>Send test notification</Button>}
    {note && <p className="text-xs text-fg-muted" role="status">{note}</p>}
  </div>;
}
