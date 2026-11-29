import { useSuspenseQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { MotionConfig } from "motion/react";
import { OfflineBanner } from "./OfflineBanner";
import { calibrationService, type BaselinePromptStatus } from "@/services/calibrationService";
import { VIEW_ORDER, type ViewMode } from "@/types/domain";
import { IdentityProvider, useAnonymousIdentity } from "@/hooks/useAnonymousIdentity";
import { useTheme } from "@/hooks/useTheme";
import { VotesProvider, useVotes } from "@/hooks/useVotes";
import { JourneyProvider, useJourneyCues } from "@/hooks/useJourneyCues";
import { AnimatePresence } from "motion/react";
import { MIRROR_UNLOCK_ANSWERS } from "@/domain/journeyCues";
import { JourneyCuePill } from "./JourneyCuePill";
import { questionsQuery } from "@/services/queries";
import { AppFrame } from "./AppFrame";
import { AppHeader } from "./AppHeader";
import { FocusFeed } from "./FocusFeed";
import { StreamFeed } from "./StreamFeed";
import { LifeMirrorSheet } from "./LifeMirrorSheet";
import { LoginModal } from "./LoginModal";
import { consumeRestoreFragment } from "@/platform/restoreLink";
import { AnalysisDrawer } from "./AnalysisDrawer";
import { TabPager } from "./TabPager";
import { LifeMirrorPanel } from "./LifeMirrorPanel";
import { QuestionStudioModal } from "./QuestionStudioModal";
import type { StreamFilter } from "@/domain/streamFilters";

export function AppShell() {
  return (
    <MotionConfig reducedMotion="user">
      <IdentityProvider>
        <VotesProvider>
          <JourneyProvider>
            <ShellBody />
          </JourneyProvider>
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
  const { ready: votesReady, votes, lockChange } = useVotes();
  // Leaving the tab locks any open "Wrong tap? Change" option.
  useEffect(() => lockChange(), [view, lockChange]);
  const [analysisId, setAnalysisId] = useState<string | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [streamFilter, setStreamFilter] = useState<StreamFilter>("all");
  const [pager, setPager] = useState<{ progress: number; dragging: boolean }>({ progress: 0, dragging: false });
  const onProgress = useCallback((progress: number, dragging: boolean) => setPager({ progress, dragging }), []);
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

  // Journey cues: report view/overlays, retire cues when their action happens.
  const journey = useJourneyCues();
  const { reportView, setOverlay, markDone } = journey;
  const firstView = useRef(view);
  useEffect(() => {
    reportView(view);
    if (view !== firstView.current) markDone("hasSwitchedTab");
    if (view === "mirror" && Object.keys(votes).length >= MIRROR_UNLOCK_ANSWERS) markDone("hasVisitedYouAfterUnlock");
  }, [view, votes, reportView, markDone]);
  useEffect(() => {
    if (analysisId) markDone("hasOpenedPerspectives");
  }, [analysisId, markDone]);
  useEffect(() => setOverlay("analysis", analysisId !== null), [analysisId, setOverlay]);
  useEffect(() => setOverlay("settings", profileOpen), [profileOpen, setOverlay]);
  useEffect(() => setOverlay("login", loginOpen), [loginOpen, setOverlay]);
  useEffect(() => setOverlay("studio", studioOpen), [studioOpen, setOverlay]);

  return (
    <>
      <AppFrame>
        <AppHeader view={view} onViewChange={setView} onOpenProfile={() => setProfileOpen(true)} progress={pager.progress} dragging={pager.dragging} pulseMirror={journey.cue === "mirror"} />
        <div className="pointer-events-none relative z-20 h-0">
          <div className="absolute inset-x-0 top-2 flex justify-center px-4">
            <AnimatePresence>
              {journey.cue === "tabs" && (
                <JourneyCuePill testId="cue-tabs" icon="sideways" onClick={() => markDone("hasSwitchedTab")} onDismiss={() => markDone("hasSwitchedTab")}>
                  Swipe sideways anytime for Stream &amp; Mirror
                </JourneyCuePill>
              )}
              {journey.cue === "mirror" && (
                <JourneyCuePill testId="cue-mirror" onClick={() => setView("mirror")}>
                  Your Mirror is taking shape · <span className="text-signal">View</span>
                </JourneyCuePill>
              )}
            </AnimatePresence>
          </div>
        </div>
        <OfflineBanner />
        <main className="relative min-h-0 flex-1" data-testid={`view-${view}`}>
          {/* All three panes stay mounted so switching keeps scroll position and the Focus deck. */}
          {ready && profile && baseline && (
            <div key={profile.id} className="h-full">
              <TabPager
                index={VIEW_ORDER.indexOf(view)}
                onIndexChange={(i) => setView(VIEW_ORDER[i] ?? "focus")}
                onProgress={onProgress}
                locked={analysisId !== null || profileOpen || loginOpen || studioOpen}
                panes={[
                  {
                    id: "focus",
                    node: (
                      <FocusFeed questions={questions} baselineStatus={baseline.status} onOpenAnalysis={setAnalysisId}
                        onSuggest={() => setStudioOpen(true)}
                        onBrowseTrending={() => {
                          setStreamFilter("trending");
                          setView("stream");
                        }}
                      />
                    ),
                  },
                  {
                    id: "stream",
                    node: <StreamFeed questions={questions} onOpenAnalysis={setAnalysisId} filter={streamFilter} onFilterChange={setStreamFilter} />,
                  },
                  { id: "mirror", node: <LifeMirrorPanel questions={questions} /> },
                ]}
              />
            </div>
          )}
        </main>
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
