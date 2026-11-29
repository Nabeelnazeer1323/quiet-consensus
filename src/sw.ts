/** The app's single service worker (built by vite-plugin-pwa injectManifest, no precache). */
import { registerWorker, type CacheStorageLike, type WorkerScope } from "./sw/worker";

const scope = globalThis as unknown as WorkerScope & { caches: CacheStorageLike };
registerWorker(scope, scope.caches);
