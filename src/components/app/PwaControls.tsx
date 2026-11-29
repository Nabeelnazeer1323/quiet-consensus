import { useEffect, useState, useSyncExternalStore } from "react";
import { Check, Download, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { pwaService } from "@/services/pwaService";
import type { InstallGuide } from "@/types/pwa";

const guides: Record<InstallGuide, { title: string; steps: string[] }> = {
  "firefox-android": { title: "Install Mirror in Firefox", steps: ["Open Firefox’s three-dot menu.", "Choose Install, or Add to Home screen, then confirm."] },
  "firefox-desktop": { title: "Mirror on your desktop", steps: ["On Windows, choose Add tab to taskbar beside Firefox’s address bar, then confirm.", "If that option isn’t available, bookmark Mirror or open it in Chrome or Edge and choose Install from the browser menu."] },
  ios: { title: "Add Mirror to your Home Screen", steps: ["Open Mirror in Safari and tap Share.", "Choose Add to Home Screen, then tap Add."] },
  browser: { title: "Install Mirror", steps: ["Open your browser’s menu.", "Choose Install app or Add to Home screen, if available, then confirm."] },
};

export function PwaUpdateNotice({ blocked }: { blocked: boolean }) {
  const state = useSyncExternalStore(pwaService.subscribe, pwaService.getSnapshot, pwaService.getServerSnapshot);
  useEffect(() => {
    pwaService.setRefreshBlocked(blocked);
    return () => pwaService.setRefreshBlocked(true);
  }, [blocked]);
  useEffect(() => {
    if (!state.updateReady) return;
    toast.custom(() => <div role="status" className="flex w-full max-w-sm items-start gap-3 rounded-lg border border-line bg-elevated p-4 text-fg shadow-analysis">
      <RefreshCw className="mt-0.5 size-4 shrink-0 text-signal" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">We’ve made Mirror better.</p>
        <p className="mt-1 text-xs text-fg-secondary">Tap to refresh when you’re ready.</p>
        <Button size="sm" className="mt-3" onClick={() => {
          if (!pwaService.requestRefresh()) toast("Finish your answer, save any draft, and close open panels first.", { id: "mirror-update-blocked" });
        }}>Tap to refresh</Button>
      </div>
    </div>, {
      id: "mirror-update",
      duration: Infinity,
    });
  }, [state.updateReady, blocked]);
  return null;
}

export function PwaInstallButton() {
  const state = useSyncExternalStore(pwaService.subscribe, pwaService.getSnapshot, pwaService.getServerSnapshot);
  const [guideOpen, setGuideOpen] = useState(false);
  const [prompting, setPrompting] = useState(false);
  const guide = guides[state.guide];
  return <>
    <Button variant="outline" disabled={state.installed || prompting} className="min-h-11 w-full border-line bg-transparent text-fg-secondary hover:bg-tint" onClick={async () => {
      setPrompting(true);
      try {
        if (await pwaService.install() === "guide") setGuideOpen(true);
      } finally { setPrompting(false); }
    }}>
      {state.installed ? <Check /> : <Download />} {state.installed ? "Mirror is installed" : "Install Mirror"}
    </Button>
    <Dialog open={guideOpen} onOpenChange={setGuideOpen}>
      <DialogContent className="border-line bg-elevated text-fg sm:max-w-sm">
        <DialogTitle className="font-headline text-xl">{guide.title}</DialogTitle>
        <DialogDescription className="text-fg-muted">Your anonymous account stays on this device.</DialogDescription>
        <ol className="list-decimal space-y-3 pl-5 text-sm leading-relaxed text-fg-secondary">
          {guide.steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
        <Button onClick={() => setGuideOpen(false)}>Done</Button>
      </DialogContent>
    </Dialog>
  </>;
}