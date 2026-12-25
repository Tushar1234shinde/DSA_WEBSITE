import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  useEffect,
  type ReactNode,
} from "react";

type Theme = "light" | "dark";

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

export const THEME_STORAGE_KEY = "dsa-theme";
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}

export function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "dark";

  try {
    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (isTheme(savedTheme)) return savedTheme;

    const savedProgress = window.localStorage.getItem("dsa-learning-progress");
    if (savedProgress) {
      const progress: unknown = JSON.parse(savedProgress);
      if (typeof progress === "object" && progress !== null && "preferences" in progress) {
        const preferences = progress.preferences;
        if (typeof preferences === "object" && preferences !== null && "theme" in preferences && isTheme(preferences.theme)) {
          return preferences.theme;
        }
      }
    }
  } catch {
    return "dark";
  }

  return "dark";
}

export function applyRootTheme(theme: Theme) {
  const root = document.documentElement;
  if (root.classList.contains(theme) && !root.classList.contains(theme === "dark" ? "light" : "dark")) return;
  root.classList.remove("light", "dark");
  root.classList.add(theme);
  root.style.colorScheme = theme;
}

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);

  const setTheme = useCallback((nextTheme: Theme) => {
    setThemeState((currentTheme) => currentTheme === nextTheme ? currentTheme : nextTheme);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((currentTheme) => currentTheme === "light" ? "dark" : "light");
  }, []);

  useLayoutEffect(() => {
    applyRootTheme(theme);
    if (window.localStorage.getItem(THEME_STORAGE_KEY) !== theme) {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
  }, [theme]);

  useEffect(() => {
    const syncTheme = (event: StorageEvent) => {
      // Storage events only arrive from *other* tabs. Setting the same value is
      // intentionally a no-op, which prevents a cross-tab write/render loop.
      if (event.key === THEME_STORAGE_KEY && isTheme(event.newValue)) {
        setTheme(event.newValue);
      }
    };
    window.addEventListener("storage", syncTheme);
    return () => window.removeEventListener("storage", syncTheme);
  }, [setTheme]);

  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, setTheme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}
