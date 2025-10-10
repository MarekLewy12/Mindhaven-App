import styled from "styled-components";
import { Card } from "react-bootstrap";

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
    const [r = 0, g = 0, b = 0] = color
      .replace(/rgba?\(|\)|\s/g, "")
      .split(",")
      .map(Number);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  return color;
};

const isDarkMode = (theme) => theme.mode === "dark" || theme.isDarkMode;

export const CompassCard = styled(Card)`
  background: ${({ theme }) => theme.colors.cardBackground};
  border: 1px solid ${({ theme }) => theme.colors.cardBorder};
  color: ${({ theme }) => theme.colors.textPrimary};
  border-radius: 18px;
  transition:
    box-shadow ${({ theme }) => theme.transitions.fast},
    border-color ${({ theme }) => theme.transitions.fast};
  box-shadow: ${({ theme, $variant }) =>
    $variant === "hero"
      ? isDarkMode(theme)
        ? "0 18px 38px rgba(5, 12, 24, 0.45)"
        : "0 14px 36px rgba(15, 23, 42, 0.08)"
      : "none"};

  &:hover {
    border-color: ${({ theme }) => withAlpha(theme.colors.primary, 0.32)};
    box-shadow: ${({ theme, $variant }) =>
      $variant === "hero"
        ? isDarkMode(theme)
          ? "0 20px 46px rgba(5, 12, 24, 0.5)"
          : "0 18px 42px rgba(15, 23, 42, 0.12)"
        : "0 10px 24px rgba(15, 23, 42, 0.1)"};
  }
`;

export const CompassBody = styled.div`
  padding: ${({ $variant, theme }) =>
    $variant === "hero" ? theme.spacing.lg : theme.spacing.md};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
`;

export const CenteredSection = styled.div`
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`;

export const HeaderRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`;

export const HistoryButton = styled.button`
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => withAlpha(theme.colors.accent, 0.25)};
  background: ${({ theme }) => withAlpha(theme.colors.accent, 0.12)};
  color: ${({ theme }) => theme.colors.accent};
  font-size: 0.8rem;
  font-weight: 600;
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => withAlpha(theme.colors.accent, 0.4)};
    background: ${({ theme }) => withAlpha(theme.colors.accent, 0.18)};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.accent};
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
  }
`;

export const HeroSubtitle = styled.p`
  font-size: 0.95rem;
  margin: 0 0 ${({ theme }) => theme.spacing.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const Prompt = styled.p`
  margin: 0;
  font-size: 0.9rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-align: center;
`;

export const MoodGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(72px, 1fr));
  gap: 0.9rem;
  justify-items: center;
  align-items: stretch;
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
`;

const moodBackground = (theme, selected) => {
  const accent = theme.colors.primary;

  if (selected) {
    return `linear-gradient(135deg, ${withAlpha(accent, 0.22)}, ${withAlpha(
      theme.colors.accent || accent,
      0.3
    )})`;
  }

  if (isDarkMode(theme)) {
    return withAlpha(theme.colors.backgroundSubtle, 0.4);
  }

  return `linear-gradient(140deg, rgba(255, 255, 255, 0.96), ${withAlpha(
    theme.colors.backgroundSubtle,
    0.85
  )})`;
};

export const MoodButton = styled.button`
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  padding: 0.75rem 0.85rem;
  min-width: 64px;
  width: clamp(64px, 100%, 120px);
  border-radius: 18px;
  border: 2px solid
    ${({ theme, $selected }) =>
      $selected
        ? withAlpha(theme.colors.primary, 0.6)
        : withAlpha(theme.colors.primary, 0.2)};
  background: ${({ theme, $selected }) => moodBackground(theme, $selected)};
  box-shadow: ${({ theme, $selected }) =>
    $selected
      ? `0 12px 26px ${withAlpha(theme.colors.primary, 0.24)}`
      : `0 6px 16px ${withAlpha(theme.colors.divider, 0.25)}`};
  color: ${({ theme }) => theme.colors.textPrimary};
  font-weight: 600;
  cursor: pointer;
  transition:
    border-color ${({ theme }) => theme.transitions.normal},
    box-shadow ${({ theme }) => theme.transitions.normal},
    transform ${({ theme }) => theme.transitions.fast};

  &:hover {
    transform: translateY(-2px);
    border-color: ${({ theme }) => withAlpha(theme.colors.primary, 0.4)};
    box-shadow: 0 12px 24px ${({ theme }) => withAlpha(theme.colors.primary, 0.2)};
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

export const MoodEmoji = styled.span`
  font-size: 1.6rem;
`;

export const MoodLabel = styled.span`
  font-size: 0.75rem;
  font-weight: 700;
  color: ${({ theme }) => withAlpha(theme.colors.textSecondary, 0.9)};
  letter-spacing: 0.01em;
  text-align: center;
`;

export const NoteWrapper = styled.div`
  margin-top: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.md};
  border-radius: 16px;
  background: ${({ theme }) =>
    isDarkMode(theme)
      ? withAlpha(theme.colors.backgroundSubtle, 0.5)
      : withAlpha(theme.colors.backgroundSubtle, 0.35)};
  border: 1px solid ${({ theme }) => withAlpha(theme.colors.cardBorder, 0.8)};
  width: 100%;
  max-width: 520px;
  text-align: left;
`;

export const NoteHeader = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  margin-bottom: ${({ theme }) => theme.spacing.sm};
`;

export const NoteEmoji = styled.span`
  font-size: 1.5rem;
`;

export const NoteLabel = styled.label`
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const NoteTextarea = styled.textarea`
  width: 100%;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.colors.cardBorder};
  background: ${({ theme }) =>
    isDarkMode(theme)
      ? withAlpha(theme.colors.background, 0.85)
      : withAlpha(theme.colors.background, 1)};
  color: ${({ theme }) => theme.colors.textPrimary};
  padding: ${({ theme }) => theme.spacing.sm};
  resize: vertical;
  min-height: 96px;
  transition: border-color ${({ theme }) => theme.transitions.fast};

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 3px ${({ theme }) => withAlpha(theme.colors.primary, 0.2)};
    outline: none;
  }
`;

export const ActionButtons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.sm};
  margin-top: ${({ theme }) => theme.spacing.sm};
`;

export const PrimaryAction = styled.button`
  padding: 0.6rem 1.1rem;
  border-radius: 12px;
  border: none;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textOnPrimary};
  background: ${({ theme }) =>
    `linear-gradient(135deg, ${withAlpha(theme.colors.primary, 1)}, ${withAlpha(
      theme.colors.accent || theme.colors.primary,
      1
    )})`};
  box-shadow: 0 12px 26px ${({ theme }) => withAlpha(theme.colors.primary, 0.25)};
  transition: transform ${({ theme }) => theme.transitions.fast};

  &:hover {
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.7;
    cursor: wait;
    transform: none;
  }
`;

export const SecondaryAction = styled.button`
  padding: 0.6rem 1.1rem;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.colors.cardBorder};
  font-weight: 600;
  background: ${({ theme }) =>
    isDarkMode(theme)
      ? withAlpha(theme.colors.backgroundSubtle, 0.45)
      : withAlpha(theme.colors.backgroundSubtle, 0.65)};
  color: ${({ theme }) => theme.colors.textSecondary};
  transition: transform ${({ theme }) => theme.transitions.fast};

  &:hover {
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

export const ErrorMessage = styled.div`
  margin-top: ${({ theme }) => theme.spacing.xs};
  color: ${({ theme }) => theme.colors.error};
  font-weight: 600;
`;

export const ResultBanner = styled.div`
  margin-top: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  border-radius: 14px;
  background: ${({ theme }) => withAlpha(theme.colors.accent, 0.16)};
  border: 1px solid ${({ theme }) => withAlpha(theme.colors.accent, 0.35)};
  color: ${({ theme }) => theme.colors.textPrimary};
  box-shadow: 0 10px 24px ${({ theme }) => withAlpha(theme.colors.accent, 0.18)};
  width: 100%;
  max-width: 520px;
  text-align: left;
`;

export const ResultMeta = styled.div`
  font-weight: 600;
  margin-bottom: ${({ theme }) => theme.spacing.xs};
`;

export const ResultText = styled.p`
  margin: 0;
  font-size: 0.9rem;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const CooldownInfo = styled.div`
  margin-top: ${({ theme }) => theme.spacing.xs};
  font-size: 0.75rem;
  color: ${({ theme }) => withAlpha(theme.colors.textSecondary, 0.8)};
`;
