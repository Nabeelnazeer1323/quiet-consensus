import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { ViewMode } from "@/types/domain";
import { IdentityProvider, useAnonymousIdentity } from "@/hooks/useAnonymousIdentity";
import { useTheme } from "@/hooks/useTheme";
import { VotesProvider, useVotes } from "@/hooks/useVotes";
import { questionsQuery } from "@/services/queries";
import { AppFrame } from "./AppFrame";
import { AppHeader } from "./AppHeader";
import { FocusFeed } from "./FocusFeed";
import { StreamFeed } from "./StreamFeed";
import { ProfileSheet } from "./ProfileSheet";

export function AppShell() {
  return (
    <IdentityProvider>
      <VotesProvider>
        <ShellBody />
      </VotesProvider>
    </IdentityProvider>
  );
}

function ShellBody() {
  const [view, setView] = useState<ViewMode>("focus");
  const [profileOpen, setProfileOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const { data: questions } = useSuspenseQuery(questionsQuery);
  const { profile } = useAnonymousIdentity();
  const { ready } = useVotes();

  return (
    <>
      <AppFrame>
        <AppHeader view={view} onViewChange={setView} onOpenProfile={() => setProfileOpen(true)} />
        <main className="relative min-h-0 flex-1" data-testid={`view-${view}`}>
          {/* Both views stay mounted so switching keeps scroll position and the Focus deck. */}
          {ready && profile && (
            <div key={profile.id} className="h-full">
              <div className={view === "focus" ? "h-full" : "hidden"}>
                <FocusFeed questions={questions} />
              </div>
              <div className={view === "stream" ? "h-full" : "hidden"}>
                <StreamFeed questions={questions} />
              </div>
            </div>
          )}
        </main>
        <div className="pb-safe" />
      </AppFrame>
      <ProfileSheet open={profileOpen} onOpenChange={setProfileOpen} theme={theme} onThemeChange={setTheme} />
    </>
  );
}
