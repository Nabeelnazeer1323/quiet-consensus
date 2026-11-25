import { useCallback, useEffect, useState } from "react";
import { readJSON, writeJSON } from "@/platform/storage";

export const THEMES = [
  { id: "calm-slate", label: "Calm Slate" },
  { id: "editorial-paper", label: "Editorial Paper" },
  { id: "warm-organic", label: "Warm Organic" },
] as const;
export type ThemeId = (typeof THEMES)[number]["id"];
export const DEFAULT_THEME: ThemeId = "calm-slate";
/** Theme is a device preference, not part of the anonymous persona. */
export const THEME_KEY = "pref.theme";

export function applyTheme(id: ThemeId) {
  document.documentElement.dataset["theme"] = id;
}

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeId>(DEFAULT_THEME);
  useEffect(() => {
    const stored = readJSON<ThemeId>(THEME_KEY, DEFAULT_THEME);
    const valid = THEMES.some((t) => t.id === stored) ? stored : DEFAULT_THEME;
    setThemeState(valid);
    applyTheme(valid);
  }, []);
  const setTheme = useCallback((id: ThemeId) => {
    setThemeState(id);
    applyTheme(id);
    writeJSON(THEME_KEY, id);
  }, []);
  return { theme, setTheme };
}

/** Inline pre-paint script (runs before hydration) to avoid a theme flash. */
export const THEME_BOOT_SCRIPT = `try{var t=JSON.parse(localStorage.getItem("aqa.${THEME_KEY}")||'"${DEFAULT_THEME}"');document.documentElement.dataset.theme=t}catch(e){}`;
