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
          {view === "focus" ? (
            ready && profile ? (
              <FocusFeed key={profile.id} questions={questions} />
            ) : null
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-8 text-center">
              <p className="font-headline text-3xl leading-tight text-fg">Scan what everyone's answering.</p>
              <p className="text-sm text-fg-muted">The Stream feed arrives in the next step.</p>
            </div>
          )}
        </main>
        <div className="pb-safe" />
      </AppFrame>
      <ProfileSheet open={profileOpen} onOpenChange={setProfileOpen} theme={theme} onThemeChange={setTheme} />
    </>
  );
}
