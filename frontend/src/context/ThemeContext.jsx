import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
} from "react";
import { ThemeProvider as StyledThemeProvider } from "styled-components";
import { getThemeByPathCode, defaultTheme } from "../theme";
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

    if (isDarkMode) {
      document.body.classList.add("dark-mode");
    } else {
      document.body.classList.remove("dark-mode");
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
  };

  // motyw na podstawie ścieżki użytkownika
  const theme = useMemo(() => {
    const pathCode = profile?.path_code_name;
    const selectedTheme = getThemeByPathCode(pathCode);

    // dark mode do motywu
    return {
      ...selectedTheme,
      isDarkMode,
    };
  }, [profile?.path_code_name, isDarkMode]);

  // Wartość kontekstu
  const contextValue = useMemo(
    () => ({
      currentTheme: theme.name,
      theme,
      isDarkMode,
      toggleDarkMode,
    }),
    [theme, isDarkMode]
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      <StyledThemeProvider theme={theme}>{children}</StyledThemeProvider>
    </ThemeContext.Provider>
  );
};
