import { installGuideFor } from "@/domain/pwa";
import type { InstallGuide } from "@/types/pwa";

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export interface InstallState { installed: boolean; canPrompt: boolean; guide: InstallGuide }
let promptEvent: InstallPromptEvent | null = null;

export function observeInstall(onChange: (state: InstallState) => void): () => void {
  const media = window.matchMedia("(display-mode: standalone)");
  const read = () => onChange({
    installed: media.matches || ("standalone" in navigator && navigator.standalone === true),
    canPrompt: promptEvent !== null,
    guide: installGuideFor(navigator.userAgent, /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1),
  });
  const beforePrompt = (event: Event) => {
    event.preventDefault();
    promptEvent = event as InstallPromptEvent;
    read();
  };
  const installed = () => {
    promptEvent = null;
    onChange({ installed: true, canPrompt: false, guide: installGuideFor(navigator.userAgent) });
  };
  window.addEventListener("beforeinstallprompt", beforePrompt);
  window.addEventListener("appinstalled", installed);
  media.addEventListener("change", read);
  read();
  return () => {
    window.removeEventListener("beforeinstallprompt", beforePrompt);
    window.removeEventListener("appinstalled", installed);
    media.removeEventListener("change", read);
  };
}

export async function promptInstall(): Promise<"accepted" | "dismissed" | "guide"> {
  const event = promptEvent;
  if (!event) return "guide";
  promptEvent = null;
  try {
    await event.prompt();
    return (await event.userChoice).outcome;
  } catch {
    return "guide";
  }
}