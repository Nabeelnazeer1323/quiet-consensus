import { useState } from "react";
import type { ViewMode } from "@/types/domain";
import { IdentityProvider } from "@/hooks/useAnonymousIdentity";
import { useTheme } from "@/hooks/useTheme";
import { AppFrame } from "./AppFrame";
import { AppHeader } from "./AppHeader";
import { ProfileSheet } from "./ProfileSheet";

export function AppShell() {
  const [view, setView] = useState<ViewMode>("focus");
  const [profileOpen, setProfileOpen] = useState(false);
  const { theme, setTheme } = useTheme();

  return (
    <IdentityProvider>
      <AppFrame>
        <AppHeader view={view} onViewChange={setView} onOpenProfile={() => setProfileOpen(true)} />
        <main className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center" data-testid={`view-${view}`}>
          <p className="font-headline text-3xl leading-tight text-fg">
            {view === "focus" ? "One question at a time." : "Scan what everyone's answering."}
          </p>
          <p className="text-sm text-fg-muted">
            {view === "focus" ? "The Focus feed arrives in the next step." : "The Stream feed arrives after Focus."}
          </p>
        </main>
        <div className="pb-safe" />
      </AppFrame>
      <ProfileSheet open={profileOpen} onOpenChange={setProfileOpen} theme={theme} onThemeChange={setTheme} />
    </IdentityProvider>
  );
}
