"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ThemeId } from "@/lib/types";

const THEME_KEY = "lumen:theme";
export const THEMES: ThemeId[] = ["midnight", "paper", "mist", "grove"];

export const THEME_META: Record<
  ThemeId,
  { label: string; color: string; scheme: "light" | "dark" }
> = {
  midnight: { label: "Midnight", color: "#0c1222", scheme: "dark" },
  paper: { label: "Paper", color: "#f4efe6", scheme: "light" },
  mist: { label: "Mist", color: "#e8eef5", scheme: "light" },
  grove: { label: "Grove", color: "#0f1a14", scheme: "dark" },
};

type Ctx = {
  theme: ThemeId;
  setTheme: (t: ThemeId) => void;
  ready: boolean;
};

const ThemeContext = createContext<Ctx | null>(null);

function isTheme(v: string | null): v is ThemeId {
  return v === "midnight" || v === "paper" || v === "mist" || v === "grove";
}

function applyTheme(theme: ThemeId) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  const meta = THEME_META[theme];
  root.style.colorScheme = meta.scheme;
  let el = document.querySelector(
    'meta[name="theme-color"][data-lumen]',
  ) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("name", "theme-color");
    el.setAttribute("data-lumen", "1");
    document.head.appendChild(el);
  }
  el.setAttribute("content", meta.color);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>("midnight");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      const t: ThemeId = isTheme(saved) ? saved : "midnight";
      setThemeState(t);
      applyTheme(t);
    } catch {
      applyTheme("midnight");
    }
    setReady(true);
  }, []);

  const setTheme = useCallback((t: ThemeId) => {
    if (!THEMES.includes(t)) return;
    setThemeState(t);
    applyTheme(t);
    try {
      localStorage.setItem(THEME_KEY, t);
    } catch {
      /* ignore */
    }
    window.dispatchEvent(
      new CustomEvent("lumen:settings", { detail: { theme: t } }),
    );
  }, []);

  const value = useMemo(
    () => ({ theme, setTheme, ready }),
    [theme, setTheme, ready],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme within ThemeProvider");
  return ctx;
}
