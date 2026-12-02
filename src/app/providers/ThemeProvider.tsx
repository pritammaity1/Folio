import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  ThemeContext,
  type ResolvedTheme,
  type ThemeMode,
} from "./ThemeContext";

const STORAGE_KEY = "color-scheme";

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined" || !window.matchMedia) {
    return "light";
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function readStoredMode(): ThemeMode {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") {
      return stored;
    }
  } catch {
    // Ignore storage errors (e.g., restricted storage)
  }

  return "system";
}

function applyDocumentTheme(mode: ThemeMode, systemTheme: ResolvedTheme) {
  const resolved: ResolvedTheme = mode === "system" ? systemTheme : mode;
  const meta = document.querySelector('meta[name="color-scheme"]');

  if (meta) {
    meta.setAttribute(
      "content",
      mode === "system" ? "light dark" : resolved,
    );
  }

  document.documentElement.setAttribute("data-theme", resolved);
}

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [mode, setModeState] = useState<ThemeMode>(() => readStoredMode());
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() =>
    getSystemTheme(),
  );

  const resolvedTheme: ResolvedTheme =
    mode === "system" ? systemTheme : mode;

  useEffect(() => {
    applyDocumentTheme(mode, systemTheme);
  }, [mode, systemTheme]);

  useEffect(() => {
    if (!window.matchMedia) {
      return;
    }

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleMediaChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? "dark" : "light");
    };

    mediaQuery.addEventListener("change", handleMediaChange);
    return () => {
      mediaQuery.removeEventListener("change", handleMediaChange);
    };
  }, []);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) {
        return;
      }

      if (event.newValue === "light" || event.newValue === "dark") {
        setModeState(event.newValue);
      } else {
        setModeState("system");
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const setMode = useCallback((nextMode: ThemeMode) => {
    setModeState(nextMode);

    try {
      if (nextMode === "system") {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, nextMode);
      }
    } catch {
      // Ignore storage errors; theme still applies in-memory
    }
  }, []);

  // Two-state comfort toggle per modern-web-guidance:
  // If the opposite of currently rendered scheme matches system, revert to system.
  const toggleTheme = useCallback(() => {
    const target: ResolvedTheme =
      resolvedTheme === "dark" ? "light" : "dark";
    setMode(target === systemTheme ? "system" : target);
  }, [resolvedTheme, systemTheme, setMode]);

  const value = useMemo(
    () => ({
      mode,
      resolvedTheme,
      systemTheme,
      setMode,
      toggleTheme,
    }),
    [mode, resolvedTheme, systemTheme, setMode, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export default ThemeProvider;
