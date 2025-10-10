/**
 * Definicje motywów dla MindHaven
 *
 * System tematów oparty na styled-components ThemeProvider.
 * Każda ścieżka (Oaza Spokoju, Pewny Krok, Sztuka Optymizmu)
 * ma dedykowany zestaw kolorów i stylów.
 */

const baseTheme = {
  fonts: {
    body: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    heading: "'Nunito', 'Inter', sans-serif",
    monospace: "'Fira Code', 'Courier New', monospace",
  },
  fontSizes: {
    xs: "0.75rem", // 12px
    sm: "0.875rem", // 14px
    md: "1rem", // 16px
    lg: "1.125rem", // 18px
    xl: "1.25rem", // 20px
    "2xl": "1.5rem", // 24px
    "3xl": "1.875rem", // 30px
    "4xl": "2.25rem", // 36px
  },
  fontWeights: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  spacing: {
    xs: "0.25rem", // 4px
    sm: "0.5rem", // 8px
    md: "1rem", // 16px
    lg: "1.5rem", // 24px
    xl: "2rem", // 32px
    "2xl": "3rem", // 48px
    "3xl": "4rem", // 64px
  },
  borderRadius: {
    sm: "0.25rem", // 4px
    md: "0.5rem", // 8px
    lg: "0.75rem", // 12px
    xl: "1rem", // 16px
    full: "9999px",
  },
  shadows: {
    sm: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    md: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
    lg: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
    xl: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
  },
  transitions: {
    fast: "150ms ease-in-out",
    normal: "250ms ease-in-out",
    slow: "350ms ease-in-out",
  },
  breakpoints: {
    xs: "0px",
    sm: "576px",
    md: "768px",
    lg: "992px",
    xl: "1200px",
    xxl: "1400px",
  },
};

/**
 * Motyw: Oaza Spokoju (niebieski)
 * Dla ścieżki OAZA_SPOKOJU
 */
export const oazaSpokojuTheme = {
  ...baseTheme,
  name: "oaza_spokoju",
  colors: {
    // Główne kolory
    primary: "#3b82f6",
    primaryDark: "#2563eb",
    primaryLight: "#60a5fa",
    accent: "#60a5fa",
    accentLight: "#93c5fd",

    // Tła
    background: "#ffffff",
    backgroundGradient: "linear-gradient(180deg, #f5f8ff 0%, #ffffff 100%)",
    backgroundSubtle: "#f5f8ff",

    // Karty
    cardBackground: "#ffffff",
    cardBorder: "rgba(59, 130, 246, 0.2)",
    cardBorderHover: "rgba(59, 130, 246, 0.4)",
    cardShadow: "0 1px 3px rgba(59, 130, 246, 0.1)",
    cardShadowHover: "0 4px 12px rgba(59, 130, 246, 0.15)",

    // Teksty
    textPrimary: "#1e40af",
    textSecondary: "#475569",
    textMuted: "rgba(30, 64, 175, 0.65)",
    textLight: "#94a3b8",
    textOnPrimary: "#ffffff",

    // Stany
    success: "#10b981",
    warning: "#f59e0b",
    error: "#ef4444",
    info: "#3b82f6",

    // Overlaye i dividers
    overlay: "rgba(0, 0, 0, 0.5)",
    divider: "rgba(59, 130, 246, 0.1)",

    // Interaktywne elementy
    hover: "rgba(59, 130, 246, 0.08)",
    active: "rgba(59, 130, 246, 0.16)",
    focus: "rgba(59, 130, 246, 0.24)",

    // Progress i gamifikacja
    xpBar: "#60a5fa",
    levelBadge: "#3b82f6",
    achievementGold: "#fbbf24",
  },
};

/**
 * Motyw: Pewny Krok (zielony/miętowy)
 * Dla ścieżki PEWNY_KROK
 */
export const pewnyKrokTheme = {
  ...baseTheme,
  name: "pewny_krok",
  colors: {
    // Główne kolory
    primary: "#10b981",
    primaryDark: "#059669",
    primaryLight: "#34d399",
    accent: "#2dd4bf",
    accentLight: "#5eead4",

    // Tła
    background: "#ffffff",
    backgroundGradient: "linear-gradient(180deg, #f3fef7 0%, #ffffff 100%)",
    backgroundSubtle: "#f3fef7",

    // Karty
    cardBackground: "#ffffff",
    cardBorder: "rgba(16, 185, 129, 0.2)",
    cardBorderHover: "rgba(16, 185, 129, 0.4)",
    cardShadow: "0 1px 3px rgba(16, 185, 129, 0.1)",
    cardShadowHover: "0 4px 12px rgba(16, 185, 129, 0.15)",

    // Teksty
    textPrimary: "#065f46",
    textSecondary: "#475569",
    textMuted: "rgba(6, 95, 70, 0.65)",
    textLight: "#94a3b8",
    textOnPrimary: "#ffffff",

    // Stany
    success: "#10b981",
    warning: "#f59e0b",
    error: "#ef4444",
    info: "#06b6d4",

    // Overlaye i dividers
    overlay: "rgba(0, 0, 0, 0.5)",
    divider: "rgba(16, 185, 129, 0.1)",

    // Interaktywne elementy
    hover: "rgba(16, 185, 129, 0.08)",
    active: "rgba(16, 185, 129, 0.16)",
    focus: "rgba(16, 185, 129, 0.24)",

    // Progress i gamifikacja
    xpBar: "#34d399",
    levelBadge: "#10b981",
    achievementGold: "#fbbf24",
  },
};

/**
 * Motyw: Sztuka Optymizmu (pomarańczowy)
 * Dla ścieżki SZTUKA_OPTYMIZMU
 */
export const sztukaOptymizmuTheme = {
  ...baseTheme,
  name: "sztuka_optymizmu",
  colors: {
    // Główne kolory
    primary: "#f97316",
    primaryDark: "#ea580c",
    primaryLight: "#fb923c",
    accent: "#fb923c",
    accentLight: "#fdba74",

    // Tła
    background: "#ffffff",
    backgroundGradient: "linear-gradient(180deg, #fff7ed 0%, #ffffff 100%)",
    backgroundSubtle: "#fff7ed",

    // Karty
    cardBackground: "#ffffff",
    cardBorder: "rgba(249, 115, 22, 0.2)",
    cardBorderHover: "rgba(249, 115, 22, 0.4)",
    cardShadow: "0 1px 3px rgba(249, 115, 22, 0.1)",
    cardShadowHover: "0 4px 12px rgba(249, 115, 22, 0.15)",

    // Teksty
    textPrimary: "#9a3412",
    textSecondary: "#475569",
    textMuted: "rgba(154, 52, 18, 0.65)",
    textLight: "#94a3b8",
    textOnPrimary: "#ffffff",

    // Stany
    success: "#10b981",
    warning: "#f59e0b",
    error: "#ef4444",
    info: "#f97316",

    // Overlaye i dividers
    overlay: "rgba(0, 0, 0, 0.5)",
    divider: "rgba(249, 115, 22, 0.1)",

    // Interaktywne elementy
    hover: "rgba(249, 115, 22, 0.08)",
    active: "rgba(249, 115, 22, 0.16)",
    focus: "rgba(249, 115, 22, 0.24)",

    // Progress i gamifikacja
    xpBar: "#fb923c",
    levelBadge: "#f97316",
    achievementGold: "#fbbf24",
  },
};

/**
 * Domyślny motyw (fallback gdy użytkownik nie wybrał ścieżki)
 */
export const defaultTheme = oazaSpokojuTheme;

/**
 * Mapowanie nazw ścieżek na motywy
 */
export const getThemeByPathCode = (pathCodeName) => {
  if (!pathCodeName) return defaultTheme;

  const normalizedPath = pathCodeName.toUpperCase();

  switch (normalizedPath) {
    case "OAZA_SPOKOJU":
      return oazaSpokojuTheme;
    case "PEWNY_KROK":
      return pewnyKrokTheme;
    case "SZTUKA_OPTYMIZMU":
      return sztukaOptymizmuTheme;
    default:
      return defaultTheme;
  }
};

export const media = {
  xs: `@media (min-width: ${baseTheme.breakpoints.xs})`,
  sm: `@media (min-width: ${baseTheme.breakpoints.sm})`,
  md: `@media (min-width: ${baseTheme.breakpoints.md})`,
  lg: `@media (min-width: ${baseTheme.breakpoints.lg})`,
  xl: `@media (min-width: ${baseTheme.breakpoints.xl})`,
  xxl: `@media (min-width: ${baseTheme.breakpoints.xxl})`,
};

oazaSpokojuTheme.media = media;
pewnyKrokTheme.media = media;
sztukaOptymizmuTheme.media = media;
defaultTheme.media = media;
