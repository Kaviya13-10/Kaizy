"use client";
import { createContext, useContext, useState, useEffect, ReactNode } from "react";

// ============================================================
// Kaizy — THEME STORE (Dark/Light with system detection)
// Inspired by: Rapido + Uber dark mode toggle
// ============================================================

type Theme = "dark" | "light";
type ThemeMode = "dark" | "light" | "system";
interface ThemeCtx {
  theme: Theme;
  mode: ThemeMode;
  setMode: (m: ThemeMode) => void;
  toggle: () => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeCtx>({
  theme: "dark",
  mode: "dark",
  setMode: () => {},
  toggle: () => {},
  isDark: true,
});

function resolveTheme(mode: ThemeMode): Theme {
  if (mode === "system" && typeof window !== "undefined") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return mode === "light" ? "light" : "dark";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>("dark");
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("ks-theme-v2") as ThemeMode | null;
      if (saved === "dark" || saved === "light" || saved === "system") {
        setModeState(saved);
        setTheme(resolveTheme(saved));
      } else {
        localStorage.removeItem("ks-theme");
        localStorage.setItem("ks-theme-v2", "dark");
        setModeState("dark");
        setTheme("dark");
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (mode !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setTheme(mq.matches ? "dark" : "light");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [mode]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark", "light");
    root.classList.add(theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#080808" : "#FFFFFF");
  }, [theme]);

  const setMode = (nextMode: ThemeMode) => {
    setModeState(nextMode);
    setTheme(resolveTheme(nextMode));
    try {
      localStorage.setItem("ks-theme-v2", nextMode);
    } catch {}
  };

  const toggle = () => setMode(theme === "dark" ? "light" : "dark");

  return (
    <ThemeContext.Provider value={{ theme, mode, setMode, toggle, isDark: theme === "dark" }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
