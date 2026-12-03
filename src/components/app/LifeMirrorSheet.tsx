import { useEffect, useRef, useState } from "react";
import { Copy, Download, Eye, EyeOff, KeyRound } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { useAnonymousIdentity } from "@/hooks/useAnonymousIdentity";
import { useJourneyCues } from "@/hooks/useJourneyCues";
import { THEMES, type ThemeId } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";
import { copyText } from "@/platform/clipboard";
import { downloadNodeAsPng, hardReload } from "@/platform/download";
import { currentOrigin } from "@/platform/restoreLink";
import { clearAllAppData } from "@/platform/storage";
import type { DemographicKey, Question } from "@/types/domain";
import { DEMOGRAPHICS } from "@/domain/demographics";
import { contextKeys } from "@/domain/stealthProfile";
import { RecoveryCard } from "./RecoveryCardModal";
import { PwaInstallButton } from "./PwaControls";
import { NotificationControls } from "./NotificationControls";

export function LifeMirrorSheet({
  open,
  onOpenChange,
  theme,
  onThemeChange,
  onOpenLogin,
  onOpenStudio,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  theme: ThemeId;
  onThemeChange: (t: ThemeId) => void;
  questions: Question[];
  onOpenLogin: () => void;
  onOpenStudio: () => void;
}) {
  const { profile, passphrase, startFresh, updateDemographics } = useAnonymousIdentity();
  const { reset: resetJourney } = useJourneyCues();
  const [revealed, setRevealed] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<"fresh" | "clear" | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      setRevealed(false);
      setNote(null);
    }
  }, [open]);

  const flash = (t: string) => {
    setNote(t);
    setTimeout(() => setNote(null), 2500);
  };

  return (
    <>
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="mx-auto flex max-h-[92dvh] max-w-[440px] flex-col border-line bg-drawer text-fg" data-testid="life-mirror">
          <div className="overflow-y-auto px-5 pb-10">
            {/* Identity header */}
            <header className="flex items-start justify-between gap-3 pt-3 pb-5">
              <div>
                <p className="mb-1 text-xs uppercase tracking-wider text-fg-muted">Settings</p>
                <DrawerTitle className="font-data text-base font-normal text-fg">{profile?.handle ?? "…"}</DrawerTitle>
                <DrawerDescription asChild>
                  <span className="mt-1.5 inline-flex rounded-full border border-line px-2.5 py-0.5 text-xs text-fg-muted">
                    Anonymous • No email
                  </span>
                </DrawerDescription>
              </div>
              <button onClick={onOpenLogin} className="pt-1 text-sm text-signal underline-offset-4 hover:underline">
                Switch / Log In
              </button>
            </header>

            {/* Passphrase & recovery */}
            {profile && passphrase && (
              <Section title="Your passphrase">
                <button
                  onClick={() => setRevealed((r) => !r)}
                  className="flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3 text-left"
                  aria-label={revealed ? "Hide passphrase" : "Reveal passphrase"}
                >
                  <span className={cn("font-data text-sm", revealed ? "text-fg" : "text-fg-muted")} data-testid="passphrase">
                    {revealed ? passphrase : "•••••  •••••  •••••  •••••  •••••"}
                  </span>
                  {revealed ? <EyeOff className="size-4 text-fg-muted" /> : <Eye className="size-4 text-fg-muted" />}
                </button>

                {/* Password-manager bridge: semantic form so iCloud Keychain / Chrome offer to save. */}
                <form
                  className="mt-2 grid grid-cols-2 gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    flash("If your device offers to save it, tap Save.");
                  }}
                >
                  <input type="text" name="username" autoComplete="username" value={profile.handle} readOnly hidden />
                  <input type="password" name="password" autoComplete="new-password" value={passphrase} readOnly hidden />
                  <button
                    type="button"
                    onClick={async () => flash((await copyText(passphrase)) ? "Passphrase copied." : "Couldn't copy — reveal and write it down.")}
                    className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line text-sm text-fg-secondary hover:bg-tint"
                  >
                    <Copy className="size-4" strokeWidth={1.5} /> Copy
                  </button>
                  <button type="submit" className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line text-sm text-fg-secondary hover:bg-tint">
                    <KeyRound className="size-4" strokeWidth={1.5} /> Save to Device Keychain
                  </button>
                </form>
                {note && <p className="mt-2 text-xs text-fg-muted" role="status">{note}</p>}

                <div className="mt-4">
                  <RecoveryCard ref={cardRef} handle={profile.handle} passphrase={passphrase} origin={currentOrigin()} />
                  <button
                    onClick={async () => {
                      if (!cardRef.current) return;
                      try {
                        await downloadNodeAsPng(cardRef.current, `recovery-card-${profile.handle}.png`);
                      } catch {
                        flash("Couldn't create the image. Try again.");
                      }
                    }}
                    className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-signal text-sm font-medium text-signal-fg"
                  >
                    <Download className="size-4" strokeWidth={1.75} /> Download Recovery Card (PNG)
                  </button>
                </div>
              </Section>
            )}

            {/* Preferences */}
            <Section title="Your Context">
              <YourContext demographics={profile?.demographics} onPick={(k, v) => void updateDemographics({ [k]: v })} />
            </Section>

            <Section title="Question Studio">
              <button onClick={onOpenStudio} className="min-h-11 w-full rounded-xl border border-line text-sm text-fg-secondary hover:bg-tint">
                Suggest a question for Batch #2
              </button>
            </Section>

            <Section title="Mirror on your device">
              <PwaInstallButton />
              <NotificationControls />
            </Section>

            <Section title="Theme">
              <div className="grid grid-cols-3 gap-2">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => onThemeChange(t.id)}
                    aria-pressed={theme === t.id}
                    className={cn(
                      "min-h-12 rounded-xl border px-2 text-sm transition-colors",
                      theme === t.id ? "border-line-active bg-elevated text-fg" : "border-line text-fg-secondary hover:bg-tint",
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </Section>

            <Section title="Session">
              <div className="flex flex-col gap-2">
                <button onClick={() => setConfirm("fresh")} className="min-h-11 rounded-xl border border-line text-sm text-fg-secondary hover:bg-tint">
                  Start Fresh Session
                </button>
                <button onClick={() => setConfirm("clear")} className="min-h-11 rounded-xl border border-anomaly/40 text-sm text-anomaly hover:bg-tint">
                  Clear All Local Data
                </button>
              </div>
            </Section>
          </div>
        </DrawerContent>
      </Drawer>

      <AlertDialog open={confirm !== null} onOpenChange={(o) => !o && setConfirm(null)}>
        <AlertDialogContent className="border-line bg-elevated text-fg">
          <AlertDialogTitle>{confirm === "clear" ? "Clear all local data?" : "Start a fresh anonymous session?"}</AlertDialogTitle>
          <AlertDialogDescription className="text-fg-muted">
            {confirm === "clear"
              ? "This erases every persona, vote, comment and setting on this device. Without a saved passphrase, they can't be recovered."
              : "You'll get a new handle and passphrase. Your current account stays on this device and can be restored with its passphrase."}
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-line bg-transparent text-fg-secondary">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-signal text-signal-fg"
              onClick={async () => {
                if (confirm === "clear") {
                  clearAllAppData();
                  hardReload();
                } else {
                  await startFresh();
                  resetJourney();
                  onOpenChange(false);
                }
                setConfirm(null);
              }}
            >
              {confirm === "clear" ? "Clear everything" : "Start fresh"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line py-5">
      <h3 className="mb-3 text-xs uppercase tracking-wider text-fg-muted">{title}</h3>
      {children}
    </section>
  );
}

/** Profile answers given through feed cards; changing one affects future votes only. */
function YourContext({
  demographics,
  onPick,
}: {
  demographics: Partial<Record<DemographicKey, string | number>> | undefined;
  onPick: (key: DemographicKey, value: string | number) => void;
}) {
  const keys = contextKeys(demographics);
  if (keys.length === 0)
    return <p className="text-sm text-fg-muted">Answers to “about you” questions in your feed will show up here, so you can update them if life changes.</p>;
  return (
    <div className="flex flex-col gap-4" data-testid="your-context">
      {keys.map((k) => {
        const def = DEMOGRAPHICS[k];
        return (
          <div key={k}>
            <p className="mb-1.5 text-xs text-fg-muted">{def.label}</p>
            <div role="group" aria-label={def.label} className="flex flex-wrap gap-2">
              {def.values.map((o) => (
                <button
                  key={String(o.value)}
                  aria-pressed={demographics?.[k] === o.value}
                  onClick={() => onPick(k, o.value)}
                  className={cn(
                    "min-h-10 rounded-full border px-3.5 text-sm",
                    demographics?.[k] === o.value ? "border-line-active bg-elevated text-fg" : "border-line text-fg-secondary hover:bg-tint",
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
