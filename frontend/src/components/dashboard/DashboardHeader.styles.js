// DashboardHeader.styles.js
import styled from "styled-components";

/**
 * Uwaga: zachowujemy te same className (attrs),
 * dzięki czemu motywy .theme-* i utilsy Bootstrapa działają jak dotąd.
 */

export const HeroSection = styled.section.attrs({
  className: "dashboard-hero-full",
})`
  position: relative;
`;

export const HeroInner = styled.div.attrs({
  className: "hero-full-inner",
})`
  max-width: 1200px;
  margin: 0 auto;
  text-align: center;

  /* Mobile zachowanie jak dotąd */
  @media (max-width: 576px) {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    text-align: center;
  }
`;

export const TitleRow = styled.div.attrs({
  className: "hero-full-title",
})`
  display: inline-flex;
  align-items: center;
  gap: 10px;

  h1 {
    margin: 0;
  }

  @media (max-width: 576px) {
    flex-direction: column;
    gap: 6px;
  }
`;

export const DayIcon = styled.span.attrs({
  className: "day-icon",
})`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 999px;
  color: var(--theme-accent-contrast, #ffffff);
  background: var(
    --theme-progress-bar-bg,
    linear-gradient(135deg, #6a93f8, #b88ffd)
  );
  box-shadow: 0 4px 12px rgba(20, 45, 95, 0.18);
`;

export const Tagline = styled.p.attrs({
  className: "hero-full-tagline",
})`
  color: var(--theme-secondary-text, #667085);
  font-size: 1.05rem;
  margin: 0;
`;

export const Meta = styled.div.attrs({
  className: "hero-full-meta",
})`
  display: flex;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
`;

export const MetaChip = styled.span.attrs({
  className: "meta-chip",
})`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(59, 130, 246, 0.08);
  color: #1e40af;
  border: 1px solid rgba(59, 130, 246, 0.3);
  font-weight: 700;
  font-size: 0.82rem;
  /* Warianty kolorystyczne wciąż nadpisuje globalny CSS tematów */
`;

export const UserName = styled.span.attrs({
  className: "user-name-highlight",
})`
  /* Gradient text effect - zgodny z oryginalnym CSS */
  background: linear-gradient(
    135deg,
    ${({ theme }) => theme.colors.primary},
    ${({ theme }) => theme.colors.accent}
  );
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  font-weight: 900;

  /* Dark mode automatycznie obsługiwany przez GlobalStyles.js:
     body.dark-mode .user-name-highlight używa var(--accent-gradient) */
`;
