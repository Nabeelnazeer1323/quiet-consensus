import { forwardRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import { buildRestoreUrl } from "@/platform/restoreLink";

/** Matte recovery card. Rendered to PNG by the parent. QR encodes the #restore= link. */
export const RecoveryCard = forwardRef<HTMLDivElement, { handle: string; passphrase: string; origin: string }>(
  function RecoveryCard({ handle, passphrase, origin }, ref) {
    const url = buildRestoreUrl(origin, passphrase);
    return (
      <div
        ref={ref}
        data-testid="recovery-card"
        data-restore-url={url}
        className="flex w-full flex-col gap-4 rounded-2xl bg-recovery p-5 text-recovery-fg"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-recovery-muted">Recovery card</p>
            <p className="mt-1 font-data text-sm">{handle}</p>
          </div>
          <div className="rounded-lg bg-recovery-qr p-2 text-recovery-qr-fg">
            <QRCodeSVG value={url} size={84} level="M" bgColor="transparent" fgColor="currentColor" />
          </div>
        </div>
        <p className="font-data text-[15px] leading-relaxed break-words">{passphrase.split("-").join(" · ")}</p>
        <p className="text-xs leading-snug text-recovery-muted">
          Zero email. Keep this card private — these 5 words restore your Life Mirror. Restores on this device for now;
          cross-device restore arrives with sync.
        </p>
      </div>
    );
  },
);
