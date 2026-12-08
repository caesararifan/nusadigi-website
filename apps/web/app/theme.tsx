"use client";

import { useEffect, useSyncExternalStore } from "react";

export type ThemePreference = "light" | "dark" | "system";
const themeKey = "nusadigi-workspace-theme";
const themeEvent = "nusadigi-theme-change";
let fallback: ThemePreference = "light";

function readTheme(): ThemePreference {
  try {
    const v = localStorage.getItem(themeKey);
    return v === "light" || v === "dark" || v === "system" ? v : fallback;
  } catch {
    return fallback;
  }
}
function subscribe(callback: () => void) {
  window.addEventListener(themeEvent, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(themeEvent, callback);
    window.removeEventListener("storage", callback);
  };
}
function serverTheme(): ThemePreference {
  return "light";
}
export function useThemePreference() {
  return useSyncExternalStore(subscribe, readTheme, serverTheme);
}
function apply(theme: ThemePreference) {
  document.documentElement.dataset.theme = theme;
}
function changeTheme(theme: ThemePreference) {
  fallback = theme;
  try {
    localStorage.setItem(themeKey, theme);
  } catch {
    /* Preference remains available in memory. */
  }
  apply(theme);
  window.dispatchEvent(new Event(themeEvent));
}
export function ThemeSync() {
  const theme = useThemePreference();
  useEffect(() => {
    apply(readTheme());
  }, [theme]);
  return null;
}
export function ThemeControl() {
  const theme = useThemePreference();
  return (
    <label className="sd-theme-control">
      <span className="sd-theme-label">Tema</span>
      <select
        aria-label="Tema tampilan"
        title="Tema tampilan"
        value={theme}
        onChange={(e) => changeTheme(e.target.value as ThemePreference)}
      >
        <option value="light">Terang</option>
        <option value="dark">Gelap</option>
        <option value="system">Sistem</option>
      </select>
    </label>
  );
}
