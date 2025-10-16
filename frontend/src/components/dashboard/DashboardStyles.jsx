import styled from "styled-components";

/**
 * Przykładowe styled components dla Dashboard
 *
 * Pokazuje jak migrować istniejące style CSS do styled-components.
 * Motywy są automatycznie dostępne przez props.theme.
 */

// Główny wrapper dashboardu
export const DashboardWrapper = styled.div`
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.backgroundGradient};
  padding: ${({ theme }) => theme.spacing.xl} 0;

  ${({ theme }) => theme.media.md} {
    padding: ${({ theme }) => theme.spacing["2xl"]} 0;
  }
`;

// Sekcja powitania
export const WelcomeSection = styled.section`
  text-align: center;
  margin-bottom: ${({ theme }) => theme.spacing["2xl"]};
  position: relative;

  /* Dekoracyjne tło */
  &::after {
    content: "";
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 300px;
    height: 300px;
    background: radial-gradient(
      circle,
      ${({ theme }) => theme.colors.primary}10 0%,
      transparent 70%
    );
    pointer-events: none;
    z-index: -1;
  }
`;

// Nagłówek powitania
export const DashboardGreeting = styled.h1`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: ${({ theme }) => theme.fontSizes["4xl"]};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.textPrimary};
  margin-bottom: ${({ theme }) => theme.spacing.md};

  ${({ theme }) => theme.media.md} {
    font-size: calc(${({ theme }) => theme.fontSizes["4xl"]} * 1.2);
  }
`;

// Wyróżnienie imienia użytkownika
export const UserNameHighlight = styled.span`
  color: ${({ theme }) => theme.colors.primary};
  background: linear-gradient(
    120deg,
    ${({ theme }) => theme.colors.primary}20 0%,
    ${({ theme }) => theme.colors.accent}20 100%
  );
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  display: inline-block;
  animation: fadeInScale 0.4s ease-out;

  @keyframes fadeInScale {
    from {
      opacity: 0;
      transform: scale(0.95);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }
`;

// Podtytuł
export const DashboardSubtitle = styled.p`
  font-size: ${({ theme }) => theme.fontSizes.lg};
  color: ${({ theme }) => theme.colors.textMuted};
  max-width: 600px;
  margin: 0 auto;
  line-height: 1.6;
`;

// Karta bazowa (zastępuje .card)
export const Card = styled.div`
  background: ${({ theme }) => theme.colors.cardBackground};
  border: 1px solid ${({ theme }) => theme.colors.cardBorder};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  box-shadow: ${({ theme }) => theme.colors.cardShadow};
  padding: ${({ theme }) => theme.spacing.xl};
  transition: all ${({ theme }) => theme.transitions.normal};

  &:hover {
    border-color: ${({ theme }) => theme.colors.cardBorderHover};
    box-shadow: ${({ theme }) => theme.colors.cardShadowHover};
    transform: translateY(-2px);
  }

  /* Warianty */
  ${({ variant, theme }) => {
    switch (variant) {
      case "progress":
        return `
          border-color: ${theme.colors.primary}40;
          &::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: radial-gradient(
              circle at top right,
              ${theme.colors.primary}05 0%,
              transparent 50%
            );
            pointer-events: none;
            border-radius: inherit;
          }
        `;
      case "tools":
        return `
          border-color: ${theme.colors.accent}40;
        `;
      case "activity":
        return `
          border-color: ${theme.colors.info}40;
        `;
      default:
        return "";
    }
  }}
`;

// Nagłówek sekcji z ikoną
export const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  margin-bottom: ${({ theme }) => theme.spacing.lg};
  padding-bottom: ${({ theme }) => theme.spacing.md};
  border-bottom: 1px solid ${({ theme }) => theme.colors.divider};

  /* Ikona przed tytułem */
  &::before {
    content: "${({ icon }) => icon || "✨"}";
    font-size: ${({ theme }) => theme.fontSizes["2xl"]};
    line-height: 1;
    flex-shrink: 0;
    filter: drop-shadow(0 2px 4px ${({ theme }) => theme.colors.primary}30);
  }
`;

export const SectionTitle = styled.h2`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: ${({ theme }) => theme.fontSizes.xl};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.textPrimary};
  margin: 0;
  flex: 1;
`;

// Grid dla kart narzędzi
export const ToolsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: ${({ theme }) => theme.spacing.lg};

  ${({ theme }) => theme.media.md} {
    grid-template-columns: repeat(2, 1fr);
  }

  ${({ theme }) => theme.media.lg} {
    grid-template-columns: repeat(${({ columns }) => columns || 3}, 1fr);
  }
`;

// Karta narzędzia
export const ToolCard = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.xl};
  background: ${({ theme }) => theme.colors.cardBackground};
  border: 2px solid ${({ theme }) => theme.colors.cardBorder};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  cursor: pointer;
  transition: all ${({ theme }) => theme.transitions.normal};
  text-align: center;

  &:hover:not(:disabled) {
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 8px 16px ${({ theme }) => theme.colors.primary}15;
    transform: translateY(-4px);

    .tool-icon {
      transform: scale(1.1);
      filter: drop-shadow(0 4px 8px ${({ theme }) => theme.colors.primary}40);
    }
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 2px;
  }
`;

export const ToolIcon = styled.div`
  font-size: ${({ theme }) => theme.fontSizes["3xl"]};
  transition: all ${({ theme }) => theme.transitions.normal};
  color: ${({ theme }) => theme.colors.primary};
`;

export const ToolTitle = styled.h3`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: ${({ theme }) => theme.fontSizes.lg};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.textPrimary};
  margin: 0;
`;

export const ToolDescription = styled.p`
  font-size: ${({ theme }) => theme.fontSizes.sm};
  color: ${({ theme }) => theme.colors.textMuted};
  margin: 0;
  line-height: 1.5;
`;

// Badge/chip
export const Badge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
  background: ${({ theme }) => theme.colors.primary}15;
  color: ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.borderRadius.full};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.medium};

  ${({ variant, theme }) => {
    switch (variant) {
      case "success":
        return `
          background: ${theme.colors.success}15;
          color: ${theme.colors.success};
        `;
      case "warning":
        return `
          background: ${theme.colors.warning}15;
          color: ${theme.colors.warning};
        `;
      case "error":
        return `
          background: ${theme.colors.error}15;
          color: ${theme.colors.error};
        `;
      default:
        return "";
    }
  }}
`;

// Progress bar
export const ProgressBar = styled.div`
  width: 100%;
  height: 8px;
  background: ${({ theme }) => theme.colors.divider};
  border-radius: ${({ theme }) => theme.borderRadius.full};
  overflow: hidden;
  position: relative;
`;

export const ProgressFill = styled.div`
  height: 100%;
  background: linear-gradient(
    90deg,
    ${({ theme }) => theme.colors.primary},
    ${({ theme }) => theme.colors.accent}
  );
  border-radius: ${({ theme }) => theme.borderRadius.full};
  width: ${({ progress }) => `${Math.min(Math.max(progress, 0), 100)}%`};
  transition: width ${({ theme }) => theme.transitions.slow};
  position: relative;

  /* Animowany połysk */
  &::after {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    bottom: 0;
    right: 0;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.3),
      transparent
    );
    animation: shimmer 2s infinite;
  }

  @keyframes shimmer {
    0% {
      transform: translateX(-100%);
    }
    100% {
      transform: translateX(100%);
    }
  }
`;

// Layout helpers
export const Container = styled.div`
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 ${({ theme }) => theme.spacing.lg};

  ${({ theme }) => theme.media.xl} {
    padding: 0 ${({ theme }) => theme.spacing["2xl"]};
  }
`;

export const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ gap, theme }) => gap || theme.spacing.lg};
  margin: ${({ margin }) => margin || "0"};
`;

export const Column = styled.div`
  flex: ${({ flex }) => flex || "1"};
  min-width: 0; /* Prevent flex overflow */

  ${({ theme }) => theme.media.md} {
    flex: ${({ mdFlex, flex }) => mdFlex || flex || "1"};
  }
`;
