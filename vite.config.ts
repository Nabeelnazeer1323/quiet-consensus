// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { VitePWA } from "vite-plugin-pwa";
import { copyFile } from "node:fs/promises";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    plugins: [
      // Cleanup release: keep install metadata, retire the old app-shell caches.
      VitePWA({
        registerType: "prompt",
        selfDestroying: true,
        injectRegister: null,
        manifest: false, // static public/manifest.webmanifest
        filename: "sw.js",
        outDir: "dist/client", // served root of the TanStack Start client build
        devOptions: { enabled: false },
        workbox: {
          cleanupOutdatedCaches: true,
          globDirectory: "dist/client",
          globPatterns: [],
          navigateFallback: null, // SSR app: no index.html; navigations use NetworkFirst below
          runtimeCaching: [],
        },
      }),
      {
        name: "mirror-scoped-pwa-cleanup",
        // VitePWA's default selfDestroying worker deletes every origin cache and
        // navigates active clients. Use the same-path, scoped cleanup instead.
        closeBundle: {
          order: "post",
          sequential: true,
          async handler() {
            await copyFile("public/sw.js", "dist/client/sw.js");
          },
        },
      },
    ],
  },
});
