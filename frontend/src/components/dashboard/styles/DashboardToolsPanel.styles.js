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

// Zastępuje: .dashboard-tools-panel__grid i .dashboard-tools-panel__grid--secondary
export const ToolsGrid = styled.div`
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(
    auto-fit,
    minmax(${(props) => (props.$secondary ? "200px" : "220px")}, 1fr)
  );
`;

// Zastępuje: .tools-panel-card
export const ToolCard = styled(Link)`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
  text-decoration: none;
  border: 1px solid ${({ theme }) => theme.colors.cardBorder};
  border-radius: ${({ theme }) => theme.borderRadius.xl}; // 16px
  padding: 16px 18px;
  background: linear-gradient(
    140deg,
    ${({ theme }) => theme.colors.cardBackground} 0%,
    ${({ theme }) => theme.colors.backgroundSubtle} 100%
  );
  color: ${({ theme }) => theme.colors.textPrimary};
  transition:
    transform 0.15s ease,
    box-shadow 0.2s ease,
    border-color 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    border-color: ${({ theme }) => theme.colors.cardBorderHover};
    box-shadow: ${({ theme }) => theme.colors.cardShadowHover};
  }
`;

// Zastępuje: .tools-panel-card__icon
export const ToolIcon = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 14px;
  font-size: 1.1rem;
  /* Dynamiczne kolory przekazywane przez props */
  background-color: ${(props) => props.$bgColor || "rgba(59, 130, 246, 0.1)"};
  color: ${(props) => props.$color || "#3b82f6"};
`;

// Zastępuje: .tools-panel-card__title
export const ToolTitle = styled.span`
  font-size: 1rem;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

// Zastępuje: .tools-panel-card__desc
export const ToolDescription = styled.span`
  font-size: 0.88rem;
  color: ${({ theme }) => theme.colors.textSecondary};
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
