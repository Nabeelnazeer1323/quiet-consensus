# One push-only service worker: fix stuck installs and add notifications

## What changes for users
- Installs stuck on an old version clean themselves up once and reload into the current version. Saved accounts and votes are kept.
- After that, the app always loads fresh from the network. No app files are cached, so there is no offline mode for now.
- Home-screen installation still works with the same name, icons and full-screen launch.
- The profile sheet gets a quiet Notifications row. It shows Off, Enabled, Blocked in browser settings, or a one-line note on iPhone that you must first add Mirror to the Home Screen. Once notifications are allowed, a "Send test notification" button appears.

## Steps
1. Remove `public/sw.js` and the custom copy step in `vite.config.ts`, so only one worker is built.
2. Set VitePWA to `strategies: 'injectManifest'`, `srcDir: 'src'`, `filename: 'sw.ts'`, `injectManifest: { injectionPoint: undefined }`, `outDir: 'dist/client'`, `manifest: false` (keep the static manifest), `injectRegister: null`, and dev disabled. Remove `selfDestroying` and the workbox runtime caching.
3. Add `src/sw.ts` with no fetch listener and no cache writes:
   - `install`: `skipWaiting()`.
   - `activate`: read `caches.keys()`, await deleting every key, then `clients.claim()`. Only when `keys.length > 0`, call `navigate(url)` on each window client.
   - `push`: parse JSON safely, then `showNotification` with icon `/icons/icon-192.png`, badge `/icons/badge-monochrome-96.png` and `data.url`.
   - `notificationclick`: close the notification, focus an open app window, or open `data.url || '/'`.
4. Update `src/platform/pwa.ts`: keep the existing preview, iframe, dev and `?sw=off` guards. Register `/sw.js` as a module worker with `updateViaCache: 'none'` and keep the throttled visibility `registration.update()`. Remove the update-ready toast plumbing (`MIRROR_CACHE_CLEARED`, `onNeedRefresh`) because no cached build can be stale anymore. Simplify `PwaUpdateNotice` or remove it.
5. Assets: copy the existing `public/icon-192.png` to `public/icons/icon-192.png` (today it only exists at the root). Create `public/icons/badge-monochrome-96.png`: 96×96, transparent, pure white silhouette of the Mirror mark, about 16px padding. The manifest is unchanged.
6. Add `src/platform/notifications.ts`, with no prompt on load:
   - `getNotificationCapability()` returns `unsupported`, `requires-ios-install`, `default`, `granted` or `denied`.
   - `requestNotificationPermission()` runs only from a button tap. If `VITE_VAPID_PUBLIC_KEY` is set, it subscribes through `pushManager.subscribe` and leaves a Phase 2 comment where the subscription goes to Supabase.
   - `sendLocalTestNotification()` goes through `navigator.serviceWorker.ready` with the same icon and badge.
   - Add a `notificationService` wrapper in `src/services` and types in `src/types`.
7. Add a Notifications section to `LifeMirrorSheet.tsx` that uses only theme tokens.
8. `OfflineBanner.tsx` already renders nothing, so it stays disabled.
9. Update AGENTS.md (the single push-only worker rule replaces the cleanup-release rule) and roadmap.md.

## Verification
- Unit tests for `sw.ts` handlers with mocked `caches` and `clients`: all keys are deleted before navigation; there is no navigation when no keys exist; `localStorage` is untouched; there is no fetch listener.
- Unit tests for the capability mapping (including iOS outside the Home Screen), for permission flow outcomes, and for the guards in `isSwBlockedHost`.
- A production build emits `dist/client/sw.js` with no precache manifest and no `fetch` handler.
- A browser check confirms the badge is 96×96 white on transparent and that the Notifications row states render. A real OS notification can only be confirmed on the published site, because the worker is blocked in preview.

## Technical notes
- Any user still on the old caching worker gets the new `/sw.js` on its next update check. The new worker activates, wipes the caches (including the missed `pages` cache), and reloads the old page into fresh code.
- Real push sending needs a VAPID key pair and a server sender (Phase 2). The test button works without them.
