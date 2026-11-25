import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Regression guard: app components must use semantic tokens only (themes must swap everything).
const BANNED = /\b(?:bg|text|border|fill|stroke|from|to|via|ring)-(?:white|black|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3})\b|#[0-9a-fA-F]{3,8}\b|font-\[/;

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? (f === "__tests__" ? [] : files(p)) : p.endsWith(".tsx") ? [p] : [];
  });
}

describe("design tokens", () => {
  it("app components contain no hardcoded colors or fonts", () => {
    const offenders = files("src/components/app").filter((f) => BANNED.test(readFileSync(f, "utf8")));
    expect(offenders).toEqual([]);
  });
});
