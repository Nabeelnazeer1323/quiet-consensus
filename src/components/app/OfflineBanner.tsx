import { useEffect, useState } from "react";
import { isOnline, onConnectivityChange } from "@/platform/network";

/** Quiet notice while offline; answers keep saving on the device. */
export function OfflineBanner() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    setOnline(isOnline());
    return onConnectivityChange(setOnline);
  }, []);
  if (online) return null;
  return (
    <p role="status" className="border-b border-line bg-tint px-4 py-1.5 text-center text-xs text-fg-secondary">
      You're offline — your answers are still saved on this device.
    </p>
  );
}
