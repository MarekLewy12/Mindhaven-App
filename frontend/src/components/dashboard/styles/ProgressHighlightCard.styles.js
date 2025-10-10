import styled from "styled-components";
import { ProgressBar } from "react-bootstrap";

const withAlpha = (color, alpha = 1) => {
  if (!color) {
    return `rgba(0, 0, 0, ${alpha})`;
  }

  if (color.startsWith("#")) {
    let hex = color.slice(1);
    if (hex.length === 3) {
      hex = hex
        .split("")
        .map((char) => `${char}${char}`)
        .join("");
    }
    if (hex.length >= 6) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }

  if (color.startsWith("rgb")) {
    const parts = color
      .replace(/rgba?\(|\)|\s/g, "")
      .split(",")
      .map(Number);
    const [r = 0, g = 0, b = 0] = parts;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  return color;
};

export const DEFAULT_VARIANT = "POINTS_AND_LEVELS";

export const buildVariantPalette = (theme, variant) => {
  const mode = theme.mode ?? (theme.isDarkMode ? "dark" : "light");
  const cardBackground = theme.colors.cardBackground;
  const backgroundSubtle = theme.colors.backgroundSubtle ?? theme.colors.background;

  let accent = theme.colors.primary;
  let accentAlt = theme.colors.accent || accent;

  switch (variant) {
    case "BADGES_AND_ACHIEVEMENTS":
      accent = theme.colors.warning || theme.colors.accent || theme.colors.primary;
      accentAlt = theme.colors.accentLight || theme.colors.accent || accent;
      break;
    case "NARRATIVE_JOURNEY":
      accent = theme.colors.info || theme.colors.primary;
      accentAlt = theme.colors.accent || accent;
      break;
    default:
      accent = theme.colors.primary;
      accentAlt = theme.colors.accent || accent;
      break;
  }

  const gradientStart = withAlpha(cardBackground, mode === "dark" ? 0.92 : 0.96);
  const gradientEnd = withAlpha(backgroundSubtle, mode === "dark" ? 0.9 : 0.92);
  const radialTint = withAlpha(accentAlt, mode === "dark" ? 0.18 : 0.25);

  return {
    accent,
    accentAlt,
    border: withAlpha(accent, mode === "dark" ? 0.32 : 0.24),
    background: `linear-gradient(140deg, ${gradientStart}, ${gradientEnd}), radial-gradient(120% 140% at 0% -20%, ${radialTint}, transparent)`,
    shadow:
      mode === "dark"
        ? "0 16px 36px rgba(5, 12, 24, 0.45)"
        : "0 16px 36px rgba(15, 23, 42, 0.12)",
    badgeBg: withAlpha(accent, mode === "dark" ? 0.25 : 0.16),
    badgeColor: accent,
    badgeShadow:
      mode === "dark"
        ? `0 12px 28px ${withAlpha(accent, 0.35)}`
        : `0 12px 28px ${withAlpha(accent, 0.24)}`,
    pillBg:
      mode === "dark"
        ? withAlpha(backgroundSubtle, 0.92)
        : "rgba(255, 255, 255, 0.92)",
    pillBorder: withAlpha(accent, mode === "dark" ? 0.32 : 0.22),
    pillShadow:
      mode === "dark"
        ? `0 12px 26px ${withAlpha(accent, 0.35)}`
        : `0 12px 26px ${withAlpha(accent, 0.18)}`,
    labelColor: withAlpha(accent, mode === "dark" ? 0.88 : 1),
    levelLabel: withAlpha(accent, mode === "dark" ? 0.92 : 1),
    titleColor:
      mode === "dark"
        ? theme.colors.textPrimary
        : withAlpha(accent, 0.85),
    descriptionColor: theme.colors.textSecondary,
    progressGradient: `linear-gradient(135deg, ${withAlpha(accent, 1)}, ${withAlpha(accentAlt, 1)})`,
    insightBg:
      mode === "dark"
        ? withAlpha(cardBackground, 0.94)
        : "rgba(255, 255, 255, 0.95)",
    insightBorder: withAlpha(accent, mode === "dark" ? 0.36 : 0.24),
    insightShadow:
      mode === "dark"
        ? `0 14px 28px ${withAlpha(accent, 0.35)}`
        : `0 14px 28px ${withAlpha(accent, 0.22)}`,
    insightLabel: withAlpha(accent, mode === "dark" ? 0.85 : 1),
  };
};

export const HighlightCard = styled.section`
  border-radius: 20px;
  border: 2px solid ${({ $palette }) => $palette.border};
  background: ${({ $palette }) => $palette.background};
  box-shadow: ${({ $palette }) => $palette.shadow};
  overflow: hidden;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

export const CardBody = styled.div`
  padding: clamp(1.4rem, 3vw, 1.75rem);
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
`;

export const Header = styled.header`
  display: flex;
  align-items: center;
  gap: 0.85rem;
`;

export const Badge = styled.span`
  width: 44px;
  height: 44px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  background: ${({ $palette }) => $palette.badgeBg};
  color: ${({ $palette }) => $palette.badgeColor};
  box-shadow: ${({ $palette }) => $palette.badgeShadow};
`;

export const HeaderText = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

export const Title = styled.h5`
  margin: 0;
  font-weight: 800;
  letter-spacing: 0.01em;
  color: ${({ $palette, theme }) => $palette.titleColor || theme.colors.textPrimary} !important;
`;

export const Description = styled.p`
  margin: 0;
  color: ${({ $palette, theme }) => $palette.descriptionColor || theme.colors.textSecondary};
  font-size: 0.95rem;
`;

export const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 0.75rem;
`;

export const StatPillWrap = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.78rem 0.92rem;
  border-radius: 16px;
  background: ${({ $palette }) => $palette.pillBg};
  border: 1.5px solid ${({ $palette }) => $palette.pillBorder};
  box-shadow: ${({ $palette }) => $palette.pillShadow};
`;

export const PillIcon = styled.span`
  width: 40px;
  height: 40px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  background: ${({ $palette }) => withAlpha($palette.accent, 0.12)};
  color: ${({ $palette }) => $palette.accent};
`;

export const PillContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
`;

export const PillValue = styled.div`
  font-weight: 800;
  font-size: 1rem;
  line-height: 1.2;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

export const PillLabel = styled.p`
  margin: 0;
  font-size: 0.74rem;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const LevelSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
`;

export const LevelMeta = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.6rem;
`;

export const LevelLabel = styled.span`
  font-weight: 700;
  color: ${({ $palette }) => $palette.levelLabel};
`;

export const LevelInfo = styled.span`
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const StyledProgressBar = styled(ProgressBar)`
  height: 0.75rem;
  border-radius: 999px;
  background-color: ${({ theme }) => withAlpha(theme.colors.divider, 0.35)};
  overflow: hidden;

  .progress-bar {
    background-image: ${({ $palette }) => $palette.progressGradient};
  }
`;

export const Insight = styled.div`
  background: ${({ $palette }) => $palette.insightBg};
  border: 1.5px solid ${({ $palette }) => $palette.insightBorder};
  border-radius: 18px;
  padding: 0.95rem 1rem;
  box-shadow: ${({ $palette }) => $palette.insightShadow};
`;

export const InsightLabel = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  font-weight: 700;
  color: ${({ $palette }) => $palette.insightLabel};
`;

export const InsightText = styled.p`
  margin: 0.55rem 0 0;
  font-size: 0.92rem;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const Footer = styled.footer`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const FooterIcon = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: ${({ $palette }) => $palette.accent};
`;

export const FooterText = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const StatPill = ({ icon, label, value, palette }) => (
  <StatPillWrap role="listitem" $palette={palette}>
    <PillIcon $palette={palette} aria-hidden="true">
      {icon}
    </PillIcon>
    <PillContent>
      <PillValue>{value}</PillValue>
      <PillLabel>{label}</PillLabel>
    </PillContent>
  </StatPillWrap>
);
