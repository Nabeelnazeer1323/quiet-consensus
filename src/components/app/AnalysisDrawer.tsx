import { useState } from "react";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { cn } from "@/lib/utils";
import type { Question } from "@/types/domain";
import { PerspectivesTab } from "./PerspectivesTab";
import { XRayMatrixTab } from "./XRayMatrixTab";

/** Opens only for answered questions (blind voting is preserved). */
export function AnalysisDrawer({
  question,
  myOptionId,
  onClose,
}: {
  question: Question | null;
  myOptionId: string | undefined;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<"perspectives" | "xray">("perspectives");
  const open = !!question && !!myOptionId;
  return (
    <Drawer open={open} onOpenChange={(o) => !o && onClose()}>
      <DrawerContent className="mx-auto flex h-[85dvh] max-w-[440px] flex-col border-line bg-drawer text-fg" data-testid="analysis-drawer">
        {question && myOptionId && (
          <>
            <div className="px-4 pt-3 pb-3">
              <DrawerTitle className="font-headline text-lg leading-snug font-normal text-fg">{question.prompt}</DrawerTitle>
              <DrawerDescription className="sr-only">Perspectives and demographic breakdown</DrawerDescription>
              <div role="tablist" className="mt-3 grid grid-cols-2 rounded-full border border-line p-1">
                {(["perspectives", "xray"] as const).map((t) => (
                  <button
                    key={t}
                    role="tab"
                    aria-selected={tab === t}
                    onClick={() => setTab(t)}
                    className={cn("min-h-9 rounded-full text-sm", tab === t ? "bg-elevated text-fg" : "text-fg-muted")}
                  >
                    {t === "perspectives" ? "Perspectives" : "X-Ray"}
                  </button>
                ))}
              </div>
            </div>
            {tab === "perspectives" ? (
              <PerspectivesTab key={question.id} question={question} myOptionId={myOptionId} />
            ) : (
              <XRayMatrixTab key={question.id} question={question} myOptionId={myOptionId} />
            )}
          </>
        )}
      </DrawerContent>
    </Drawer>
  );
}
