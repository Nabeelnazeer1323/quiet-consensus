import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";

async function activate(failKeys = false) {
  const handlers = new Map<string, (event: { waitUntil(p: Promise<void>): void }) => void>();
  const unregister = vi.fn(async () => true);
  const remove = vi.fn(async (_name: string) => true);
  const navigate = vi.fn();
  const postMessage = vi.fn();
  runInNewContext(await readFile("public/sw.js", "utf8"), {
    self: {
      registration: { scope: "https://mirror.example/", unregister },
      addEventListener: (type: string, handler: (event: { waitUntil(p: Promise<void>): void }) => void) => handlers.set(type, handler),
      clients: { claim: async () => {}, matchAll: async () => [{ navigate, postMessage }] },
    },
    caches: {
      keys: async () => {
        if (failKeys) throw new Error("cache failure");
        return ["workbox-precache-v2-https://mirror.example/", "workbox-runtime-https://mirror.example/", "assets", "fonts", "firebase-messaging", "workbox-runtime-https://mirror.example/other/"];
      },
      delete: remove,
    },
  });
  let pending: Promise<void> = Promise.resolve();
  handlers.get("activate")?.({ waitUntil: (p) => { pending = p; } });
  await pending.catch(() => {});
  return { unregister, remove, navigate, postMessage };
}
describe("same-path cleanup release", () => {
  it("deletes only the app caches, unregisters, and does not reload active clients", async () => {
    const result = await activate();
    expect(result.remove.mock.calls.map(([name]) => name)).toEqual([
      "workbox-precache-v2-https://mirror.example/", "workbox-runtime-https://mirror.example/", "assets", "fonts",
    ]);
    expect(result.unregister).toHaveBeenCalledTimes(1);
    expect(result.navigate).not.toHaveBeenCalled();
    expect(result.postMessage).toHaveBeenCalledWith({ type: "MIRROR_CACHE_CLEARED" });
  });
  it("still unregisters when cache access fails", async () => {
    expect((await activate(true)).unregister).toHaveBeenCalledTimes(1);
  });
});
