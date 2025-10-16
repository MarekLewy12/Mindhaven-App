import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
} from "react";
import { ThemeProvider as StyledThemeProvider } from "styled-components";
import {
  availableThemeModes,
  defaultTheme,
  getThemeVariantsByPathCode,
} from "../theme";
import { useAuth } from "./AuthContext";

/**
 * ThemeContext - zarządzanie motywem aplikacji
 * Automatycznie dobiera motyw na podstawie ścieżki użytkownika
 */

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const auth = useAuth();
  const profile = auth?.profile;

  const userIsLoggedIn = !!auth?.authTokens;
  const onboardingIsComplete = auth?.onboardingCompleted == true;

  // Dark mode
  const [isDarkMode, setIsDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem("mindhaven.theme.darkMode");
      return saved === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("mindhaven.theme.darkMode", isDarkMode.toString());
    } catch {
      // błędy localStorage
    }

    if (isDarkMode && userIsLoggedIn && onboardingIsComplete) {
      document.body.classList.add("dark-mode");
    } else {
      document.body.classList.remove("dark-mode");
    }
  }, [isDarkMode, userIsLoggedIn, onboardingIsComplete]);

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
  };

  const pathCode = profile?.path_code_name;

  const themeVariants = useMemo(
    () => getThemeVariantsByPathCode(pathCode),
    [pathCode]
  );

  const mode = isDarkMode && userIsLoggedIn ? "dark" : "light";

  const selectedVariant = themeVariants[mode] ?? defaultTheme;

  const theme = useMemo(
    () => ({
      ...selectedVariant,
      mode,
      isDarkMode,
    }),
    [selectedVariant, mode, isDarkMode]
  );

  useEffect(() => {
    const target = document.body;
    const vars = theme.cssVariables ?? {};
    const appliedKeys = Object.keys(vars);

    appliedKeys.forEach((key) => {
      target.style.setProperty(key, vars[key]);
    });

    target.dataset.themeMode = mode;

    return () => {
      appliedKeys.forEach((key) => {
        target.style.removeProperty(key);
      });
      delete target.dataset.themeMode;
    };
  }, [theme, mode]);

  // Wartość kontekstu
  const contextValue = useMemo(
    () => ({
      currentTheme: theme.name,
      theme,
      variants: themeVariants,
      mode,
      modes: availableThemeModes,
      isDarkMode,
      toggleDarkMode,
    }),
    [theme, themeVariants, mode, isDarkMode]
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      <StyledThemeProvider theme={theme}>{children}</StyledThemeProvider>
    </ThemeContext.Provider>
  );
};
