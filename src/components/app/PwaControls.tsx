import { useEffect, useState, useSyncExternalStore } from "react";
import { Download, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pwaService } from "@/services/pwaService";

export function PwaUpdateNotice({ blocked }: { blocked: boolean }) {
  const state = useSyncExternalStore(pwaService.subscribe, pwaService.getSnapshot, pwaService.getServerSnapshot);
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    pwaService.setRefreshBlocked(blocked);
    return () => pwaService.setRefreshBlocked(true);
  }, [blocked]);
  if (!state.updateReady || dismissed) return null;
  return <div role="status" className="fixed bottom-[calc(env(safe-area-inset-bottom)+1rem)] left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full border border-line bg-elevated pl-4 pr-1 text-sm text-fg shadow-analysis">
    <RefreshCw className="mr-1 size-3.5 text-fg-muted" />
    <span>Update ready ·</span>
    <Button variant="ghost" size="sm" disabled={blocked} onClick={() => pwaService.requestRefresh()} className="text-signal">Refresh</Button>
    <Button variant="ghost" size="icon" aria-label="Dismiss update" onClick={() => setDismissed(true)} className="size-9 text-fg-muted"><X className="size-3.5" /></Button>
  </div>;
}

export function PwaInstallButton() {
  const state = useSyncExternalStore(pwaService.subscribe, pwaService.getSnapshot, pwaService.getServerSnapshot);
  const [guideOpen, setGuideOpen] = useState(false);
  const [prompting, setPrompting] = useState(false);
  if (state.installed || (!state.canPrompt && state.guide === "browser")) return null;
  return <div>
    <Button variant="ghost" disabled={prompting} aria-expanded={guideOpen} className="min-h-11 w-full justify-start px-0 text-fg-secondary hover:bg-tint" onClick={async () => {
      if (!state.canPrompt) { setGuideOpen((open) => !open); return; }
      setPrompting(true);
      try { await pwaService.install(); } finally { setPrompting(false); }
    }}><Download className="size-4" /> Install app</Button>
    {guideOpen && <div className="pb-2 text-xs leading-relaxed text-fg-muted">
      {state.guide === "ios" ? <><p>In Safari, tap Share.</p><p>Choose Add to Home Screen, then Add.</p></> : <><p>Open Firefox’s three-dot menu.</p><p>Choose Install or Add to Home screen.</p></>}
    </div>}
  </div>;
}
