import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import { OfflineBanner } from "./OfflineBanner";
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
import { LifeMirrorSheet } from "./LifeMirrorSheet";
import { LoginModal } from "./LoginModal";
import { consumeRestoreFragment } from "@/platform/restoreLink";
import { AnalysisDrawer } from "./AnalysisDrawer";
import { QuestionStudioModal } from "./QuestionStudioModal";
import type { StreamFilter } from "@/domain/streamFilters";
import { PwaUpdateNotice } from "./PwaControls";

export function AppShell() {
  return (
    <MotionConfig reducedMotion="user">
      <IdentityProvider>
        <VotesProvider>
          <ShellBody />
        </VotesProvider>
      </IdentityProvider>
    </MotionConfig>
  );
}

function ShellBody() {
  const [view, setView] = useState<ViewMode>("focus");
  const [profileOpen, setProfileOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const { data: questions } = useSuspenseQuery(questionsQuery);
  const { profile } = useAnonymousIdentity();
  const { ready: votesReady, votes, saving } = useVotes();
  const [analysisId, setAnalysisId] = useState<string | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [streamFilter, setStreamFilter] = useState<StreamFilter>("all");
  const [restorePrefill, setRestorePrefill] = useState<string | undefined>(undefined);

  // #restore=<passphrase> deep link (Recovery Card QR): prefill login, scrub the URL at once.
  useEffect(() => {
    const check = () => {
      const value = consumeRestoreFragment();
      if (value) {
        setRestorePrefill(value);
        setLoginOpen(true);
      }
    };
    check();
    window.addEventListener("hashchange", check); // link opened while the app is already open
    return () => window.removeEventListener("hashchange", check);
  }, []);
  const [baseline, setBaseline] = useState<{ pid: string; status: BaselinePromptStatus } | null>(null);
  useEffect(() => {
    if (!profile) return;
    const pid = profile.id;
    void calibrationService.getBaselinePromptStatus(pid).then((status) => setBaseline({ pid, status }));
  }, [profile?.id]);
  const ready = votesReady && !!profile && baseline?.pid === profile.id;

  return (
    <>
      <PwaUpdateNotice blocked={!ready || saving || profileOpen || loginOpen || studioOpen || analysisId !== null} />
      <AppFrame>
        <AppHeader view={view} onViewChange={setView} onOpenProfile={() => setProfileOpen(true)} />
        <OfflineBanner />
        <main className="relative min-h-0 flex-1" data-testid={`view-${view}`}>
          {/* Both views stay mounted so switching keeps scroll position and the Focus deck. */}
          {ready && profile && baseline && (
            <div key={profile.id} className="h-full">
              <div className={view === "focus" ? "h-full" : "hidden"}>
                <FocusFeed questions={questions} baselineStatus={baseline.status} onOpenAnalysis={setAnalysisId}
                  onSuggest={() => setStudioOpen(true)}
                  onBrowseTrending={() => {
                    setStreamFilter("trending");
                    setView("stream");
                  }}
                />
              </div>
              <div className={view === "stream" ? "h-full" : "hidden"}>
                <StreamFeed questions={questions} onOpenAnalysis={setAnalysisId} filter={streamFilter} onFilterChange={setStreamFilter} />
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
      <LifeMirrorSheet
        open={profileOpen}
        onOpenChange={setProfileOpen}
        theme={theme}
        onThemeChange={setTheme}
        questions={questions}
        onOpenStudio={() => {
          setProfileOpen(false);
          setStudioOpen(true);
        }}
        onOpenLogin={() => {
          setRestorePrefill(undefined);
          setLoginOpen(true);
        }}
      />
      <QuestionStudioModal open={studioOpen} onOpenChange={setStudioOpen} questions={questions} />
      <LoginModal
        open={loginOpen}
        onOpenChange={setLoginOpen}
        prefill={restorePrefill}
        onSuccess={() => {
          setProfileOpen(false);
          setAnalysisId(null);
          setStudioOpen(false);
        }}
      />
    </>
  );
}
