import { useState, useSyncExternalStore } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pwaService } from "@/services/pwaService";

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
