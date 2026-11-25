import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { calibrationService, type BaselinePromptStatus } from "@/services/calibrationService";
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
import { AnalysisDrawer } from "./AnalysisDrawer";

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
  const { ready: votesReady, votes } = useVotes();
  const [analysisId, setAnalysisId] = useState<string | null>(null);
  const [baseline, setBaseline] = useState<{ pid: string; status: BaselinePromptStatus } | null>(null);
  useEffect(() => {
    if (!profile) return;
    const pid = profile.id;
    void calibrationService.getBaselinePromptStatus(pid).then((status) => setBaseline({ pid, status }));
  }, [profile?.id]);
  const ready = votesReady && !!profile && baseline?.pid === profile.id;

  return (
    <>
      <AppFrame>
        <AppHeader view={view} onViewChange={setView} onOpenProfile={() => setProfileOpen(true)} />
        <main className="relative min-h-0 flex-1" data-testid={`view-${view}`}>
          {/* Both views stay mounted so switching keeps scroll position and the Focus deck. */}
          {ready && profile && (
            <div key={profile.id} className="h-full">
              <div className={view === "focus" ? "h-full" : "hidden"}>
                <FocusFeed questions={questions} baselineStatus={baseline!.status} onOpenAnalysis={setAnalysisId} />
              </div>
              <div className={view === "stream" ? "h-full" : "hidden"}>
                <StreamFeed questions={questions} onOpenAnalysis={setAnalysisId} />
              </div>
            </div>
          )}
        </main>
        <div className="pb-safe" />
      </AppFrame>
      <AnalysisDrawer
        question={questions.find((q) => q.id === analysisId) ?? null}
        myOptionId={analysisId ? votes[analysisId]?.optionId : undefined}
        onClose={() => setAnalysisId(null)}
      />
      <ProfileSheet open={profileOpen} onOpenChange={setProfileOpen} theme={theme} onThemeChange={setTheme} />
    </>
  );
}
