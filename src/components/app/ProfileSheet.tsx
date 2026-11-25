import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { useAnonymousIdentity } from "@/hooks/useAnonymousIdentity";
import { THEMES, type ThemeId } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";

/** Life Mirror & Settings — shell for now; full identity/recovery UI lands in Phase 8. */
export function ProfileSheet({
  open,
  onOpenChange,
  theme,
  onThemeChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  theme: ThemeId;
  onThemeChange: (t: ThemeId) => void;
}) {
  const { profile } = useAnonymousIdentity();
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="mx-auto max-w-[440px] border-line bg-drawer text-fg">
        <DrawerHeader className="text-left">
          <DrawerTitle className="font-data text-base text-fg">{profile?.handle ?? "…"}</DrawerTitle>
          <DrawerDescription className="text-fg-muted">
            <span className="mt-1 inline-flex rounded-full border border-line px-2.5 py-0.5 text-xs">Anonymous • No email</span>
          </DrawerDescription>
        </DrawerHeader>
        <section className="pb-safe px-4 pb-8">
          <h3 className="mb-2 text-xs uppercase tracking-wider text-fg-muted">Theme</h3>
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
        </section>
      </DrawerContent>
    </Drawer>
  );
}
