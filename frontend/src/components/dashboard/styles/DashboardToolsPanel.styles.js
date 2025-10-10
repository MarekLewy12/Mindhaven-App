import styled from "styled-components";
import { Link } from "react-router-dom";

// Zastępuje: .dashboard-tools-panel
export const PanelContainer = styled.section`
  background: transparent;
  border: none;
  box-shadow: none;
`;

// Zastępuje: .card-body wewnątrz panelu
export const PanelBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: clamp(20px, 4vw, 28px);
`;

// Zastępuje: .dashboard-tools-panel__subtitle
export const Subtitle = styled.p`
  margin: -4px 0 4px;
  font-size: 0.95rem;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

// Zastępuje: .dashboard-tools-panel__grid z wariantami dla hierarchii wizualnej
export const ToolsGrid = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.lg}; // 24px dla lepszego oddechu

  /* Wariant PRIMARY - główne narzędzia ścieżki (2 kolumny, duże karty) */
  grid-template-columns: ${(props) => {
    if (props.$primary) return "repeat(auto-fit, minmax(280px, 1fr))";
    if (props.$secondary) return "repeat(auto-fit, minmax(200px, 1fr))";
    if (props.$compact) return "repeat(auto-fit, minmax(240px, 1fr))";
    return "repeat(auto-fit, minmax(260px, 1fr))";
  }};

  /* Responsive adjustments */
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: ${({ theme }) => theme.spacing.md};
  }
`;

// Zastępuje: .tools-panel-card z wariantami dla hierarchii
export const ToolCard = styled(Link)`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: ${(props) => (props.$variant === "primary" ? "12px" : "10px")};
  text-decoration: none;
  border: ${(props) => (props.$variant === "primary" ? "2px" : "1px")} solid
    ${({ theme }) => theme.colors.cardBorder};
  border-radius: ${({ theme }) => theme.borderRadius.xl}; // 16px
  padding: ${(props) => {
    if (props.$variant === "primary") return "24px";
    if (props.$variant === "ritual") return "16px 20px";
    return "18px 20px";
  }};

  /* Subtelny gradient tła - bardziej wyrazisty dla primary */
  background: ${(props) => {
    if (props.$variant === "primary") {
      return `linear-gradient(
        135deg,
        ${props.theme.colors.cardBackground} 0%,
        ${props.theme.colors.backgroundSubtle} 100%
      )`;
    }
    return `linear-gradient(
      150deg,
      ${props.theme.colors.cardBackground} 0%,
      ${props.theme.colors.backgroundSubtle} 100%
    )`;
  }};

  color: ${({ theme }) => theme.colors.textPrimary};
  box-shadow: ${(props) =>
    props.$variant === "primary"
      ? "0 4px 12px rgba(0, 0, 0, 0.06)"
      : "0 2px 8px rgba(0, 0, 0, 0.04)"};

  transition:
    transform 0.2s ease,
    box-shadow 0.3s ease,
    border-color 0.2s ease;

  &:hover {
    transform: translateY(-3px);
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: ${(props) =>
      props.$variant === "primary"
        ? `0 12px 32px ${props.theme.colors.cardShadowHover}`
        : `0 8px 24px ${props.theme.colors.cardShadowHover}`};
  }
`;

// Zastępuje: .tools-panel-card__icon z okrągłym tłem i lepszym stylem
export const ToolIcon = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: ${(props) => (props.$variant === "primary" ? "52px" : "44px")};
  height: ${(props) => (props.$variant === "primary" ? "52px" : "44px")};
  border-radius: ${({ theme }) => theme.borderRadius.full}; // Okrągły!
  font-size: ${(props) => (props.$variant === "primary" ? "1.3rem" : "1.1rem")};
  flex-shrink: 0;

  /* Dynamiczne kolory z subtelnym efektem */
  background: ${(props) => props.$bgColor || "rgba(59, 130, 246, 0.12)"};
  color: ${(props) => props.$color || "#3b82f6"};
  box-shadow: ${(props) =>
    props.$variant === "primary"
      ? `0 4px 12px ${props.$bgColor}80`
      : `0 2px 8px ${props.$bgColor}60`};

  transition: all 0.2s ease;

  /* Hover effect - ikona się powiększa */
  ${ToolCard}:hover & {
    transform: scale(1.08);
    box-shadow: ${(props) =>
      props.$variant === "primary"
        ? `0 6px 16px ${props.$bgColor}a0`
        : `0 4px 12px ${props.$bgColor}80`};
  }
`;

// Zastępuje: .tools-panel-card__title z lepszą typografią
export const ToolTitle = styled.span`
  font-size: ${(props) => (props.$variant === "primary" ? "1.15rem" : "1rem")};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.textPrimary};
  line-height: 1.4;
  letter-spacing: -0.01em;
`;

// Zastępuje: .tools-panel-card__desc z lepszą czytelnością
export const ToolDescription = styled.span`
  font-size: ${(props) =>
    props.$variant === "primary" ? "0.95rem" : "0.88rem"};
  color: ${({ theme }) => theme.colors.textSecondary};
  line-height: 1.5;
  opacity: 0.9;
`;

// Zastępuje: .tools-panel-card__badge
export const ToolBadge = styled.span`
  margin-top: 4px;
  align-self: flex-start;
  padding: 4px 10px;
  border-radius: ${({ theme }) => theme.borderRadius.full};
  background: ${({ theme }) => theme.colors.hover};
  color: ${({ theme }) => theme.colors.primary};
  font-size: 0.75rem;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  letter-spacing: 0.2px;
`;

// Zastępuje: .dashboard-tools-panel__group
export const GroupContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

// Zastępuje: .dashboard-tools-panel__group-header
export const GroupHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

// Zastępuje: .tools-panel-empty
export const EmptyState = styled.div`
  padding: 16px;
  border-radius: 14px;
  border: 1px dashed ${({ theme }) => theme.colors.cardBorder};
  background: ${({ theme }) => theme.colors.backgroundSubtle};
  font-size: 0.9rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

// Nowy komponent: RitualCard - kompaktowe "pigułki" dla codziennych rytuałów
export const RitualCard = styled(Link)`
  position: relative;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md}; // 16px
  text-decoration: none;
  border: 1px solid ${({ theme }) => theme.colors.cardBorder};
  border-radius: ${({ theme }) => theme.borderRadius.xl};
  padding: 16px 20px;
  background: ${({ theme }) => theme.colors.cardBackground};
  color: ${({ theme }) => theme.colors.textPrimary};
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    border-color 0.2s ease;

  &:hover {
    transform: translateX(4px);
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  }
`;

// Wrapper dla zawartości RitualCard
export const RitualContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
`;

// Tytuł rytuału - bardziej kompaktowy
export const RitualTitle = styled.span`
  font-size: 0.95rem;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.textPrimary};
  line-height: 1.3;
`;

// Opis rytuału - mniejszy i subtelniejszy
export const RitualDescription = styled.span`
  font-size: 0.82rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  line-height: 1.4;
  opacity: 0.85;
`;
