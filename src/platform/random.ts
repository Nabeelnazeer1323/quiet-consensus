/** Cryptographically secure, unbiased integer in [0, max). Uses rejection sampling. */
export function secureRandomInt(max: number): number {
  if (max <= 0 || max > 2 ** 32) throw new Error("max out of range");
  const limit = Math.floor(2 ** 32 / max) * max;
  const buf = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(buf);
    const v = buf[0]!;
    if (v < limit) return v % max;
  }
}

export function securePick<T>(list: readonly T[]): T {
  return list[secureRandomInt(list.length)]!;
}

export function uuid(): string {
  return crypto.randomUUID();
}

export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}
