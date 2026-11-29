import { observeInstall, promptInstall } from "@/platform/install";
import { registerServiceWorker, requestAppRefresh, setRefreshBlocked } from "@/platform/pwa";
import type { PwaState } from "@/types/pwa";

const initial: PwaState = { installed: false, canPrompt: false, guide: "browser", updateReady: false };
let state = initial;
let initialized = false;
const listeners = new Set<() => void>();
function update(patch: Partial<PwaState>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

/** Native wrappers replace this service's platform adapters, not the screens. */
export const pwaService = {
  initialize() {
    if (initialized) return;
    initialized = true;
    observeInstall(update);
    registerServiceWorker((updateReady) => update({ updateReady }));
  },
  subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
  getSnapshot: () => state,
  getServerSnapshot: () => initial,
  async install() {
    const result = await promptInstall();
    update({ canPrompt: false });
    return result;
  },
  requestRefresh: requestAppRefresh,
  setRefreshBlocked,
};