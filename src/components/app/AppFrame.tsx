import type { ReactNode } from "react";

/** Full-viewport on phones; centered mobile-proportioned column on desktop. */
export function AppFrame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-[100dvh] bg-canvas md:flex md:items-center md:justify-center md:bg-tint md:py-6">
      <div className="relative mx-auto flex h-[100dvh] w-full max-w-[440px] flex-col overflow-hidden bg-canvas md:h-[min(920px,calc(100dvh-3rem))] md:rounded-[28px] md:border md:border-line md:shadow-[var(--frame-shadow)]">
        {children}
      </div>
    </div>
  );
}
