import React, { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Inicjalizacja z localStorage lub false jako domyślne
    try {
      const saved = localStorage.getItem("mindhaven.theme.darkMode");
      return saved === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    // Zapisz preferencję w localStorage
    try {
      localStorage.setItem("mindhaven.theme.darkMode", isDarkMode.toString());
    } catch {
      // ignoruj błędy localStorage
    }

    // Dodaj/usuń klasę do body
    if (isDarkMode) {
      document.body.classList.add("dark-mode");
    } else {
      document.body.classList.remove("dark-mode");
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
  };

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleDarkMode }}>
      {children}
    </ThemeContext.Provider>
  );
};
