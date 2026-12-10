"use client";

import { createContext, useContext, useSyncExternalStore } from "react";

const SiteThemeContext = createContext(null);
const themeStorageKey = "situc-site-theme";
const themeSubscribers = new Set();

function subscribeToTheme(callback) {
  themeSubscribers.add(callback);
  window.addEventListener("storage", callback);

  return () => {
    themeSubscribers.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function getThemeSnapshot() {
  return window.localStorage.getItem(themeStorageKey) === "dark" ? "dark" : "light";
}

function getServerThemeSnapshot() {
  return "light";
}

export function SiteThemeProvider({ children }) {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  const setTheme = (nextTheme) => {
    if (nextTheme !== "light" && nextTheme !== "dark") {
      throw new Error("Theme must be either light or dark.");
    }

    window.localStorage.setItem(themeStorageKey, nextTheme);
    themeSubscribers.forEach((callback) => callback());
  };

  const toggleTheme = () => {
    setTheme(getThemeSnapshot() === "dark" ? "light" : "dark");
  };

  return (
    <SiteThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      <div className="site-theme-root" data-theme={theme}>
        {children}
      </div>
    </SiteThemeContext.Provider>
  );
}

export function useSiteTheme() {
  const context = useContext(SiteThemeContext);
  if (!context) {
    throw new Error("useSiteTheme must be used within SiteThemeProvider.");
  }
  return context;
}
