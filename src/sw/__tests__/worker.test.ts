import { readFile } from "node:fs/promises";
import { describe, expect, it, vi } from "vitest";
import { activateRescue, NOTIFICATION_ICON, registerWorker, type WorkerScope } from "@/sw/worker";

function setup(keys: string[]) {
  const order: string[] = [];
  const navigate = vi.fn(async (url: string) => { order.push(`navigate:${url}`); });
  const scope = {
    addEventListener: vi.fn(),
    skipWaiting: vi.fn(async () => {}),
    registration: { showNotification: vi.fn(async () => {}) },
    clients: { claim: vi.fn(async () => { order.push("claim"); }), matchAll: vi.fn(async () => [{ url: "https://m.example/", navigate }]), openWindow: vi.fn(async () => null) },
  } satisfies WorkerScope;
  const caches = { keys: vi.fn(async () => keys), delete: vi.fn(async (k: string) => { order.push(`delete:${k}`); return true; }) };
  return { scope, caches, navigate, order };
}

describe("stale-cache rescue", () => {
  it("deletes every cache before reloading old pages", async () => {
    const t = setup(["pages", "assets", "fonts", "workbox-precache-v2-https://m.example/"]);
    await activateRescue(t.scope, t.caches);
    expect(t.order).toEqual(["delete:pages", "delete:assets", "delete:fonts", "delete:workbox-precache-v2-https://m.example/", "claim", "navigate:https://m.example/"]);
  });
  it("does not reload clients when no legacy caches exist", async () => {
    const t = setup([]);
    await activateRescue(t.scope, t.caches);
    expect(t.navigate).not.toHaveBeenCalled();
  });
  it("never registers a fetch handler or touches localStorage", async () => {
    const t = setup([]);
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    const clear = vi.spyOn(Storage.prototype, "clear");
    registerWorker(t.scope, t.caches);
    expect(t.scope.addEventListener.mock.calls.map(([type]) => type)).toEqual(["install", "activate", "push", "notificationclick"]);
    const source = await readFile("src/sw/worker.ts", "utf8");
    expect(source).not.toMatch(/localStorage|caches\.open|cache\.put/);
    expect(setItem).not.toHaveBeenCalled();
    expect(clear).not.toHaveBeenCalled();
  });
  it("shows pushes with the app icon, badge and target url", async () => {
    const t = setup([]);
    registerWorker(t.scope, t.caches);
    const push = t.scope.addEventListener.mock.calls.find(([type]) => type === "push")?.[1] as (e: unknown) => void;
    push({ data: { json: () => ({ title: "New batch", body: "5 questions", url: "/?q=1" }) }, waitUntil: () => {} });
    expect(t.scope.registration.showNotification).toHaveBeenCalledWith("New batch", { body: "5 questions", icon: "/icon-192.png", badge: "/icons/badge-monochrome-96.png", data: { url: "/?q=1" } });
    push({ data: { json: () => { throw new Error("bad"); } }, waitUntil: () => {} });
    expect(t.scope.registration.showNotification).toHaveBeenLastCalledWith("Mirror", expect.objectContaining({ data: { url: "/" } }));
  });
});

describe("install icon assets", () => {
  it("declares separate standard and maskable icons with matching real PNG dimensions", async () => {
    const manifest = JSON.parse(await readFile("public/manifest.webmanifest", "utf8")) as {
      icons: Array<{ src: string; sizes: string; type: string; purpose: string }>;
    };
    expect(manifest.icons).toEqual([
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ]);
    for (const icon of manifest.icons) {
      const png = await readFile(`public${icon.src}`);
      expect(png.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
      expect(png.subarray(12, 16).toString("ascii")).toBe("IHDR");
      expect(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`).toBe(icon.sizes);
    }
  });

  it("uses the canonical standard icon for notifications", () => {
    expect(NOTIFICATION_ICON).toBe("/icon-192.png");
  });
});
