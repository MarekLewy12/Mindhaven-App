import { createGlobalStyle } from "styled-components";

const GlobalStyles = createGlobalStyle`
  /* Reset box-sizing */
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  /* Smooth scroll */
  html {
    scroll-behavior: smooth;
  }

  /* Dynamiczne tło body na podstawie motywu */
  body {
    background-color: ${({ theme }) => theme.colors.background};
    background-image: ${({ theme }) => theme.colors.backgroundGradient};
    background-size: cover;
    background-attachment: fixed;
    color: ${({ theme }) => theme.colors.textPrimary};
    font-family: ${({ theme }) => theme.fonts.body};
    transition:
      background-color ${({ theme }) => theme.transitions.normal},
      color ${({ theme }) => theme.transitions.normal},
      background-image ${({ theme }) => theme.transitions.slow};
    
    /* Gradient tło dla dashboardu (opcjonalne) */
    &.dashboard-page {
      background-image: ${({ theme }) => theme.colors.backgroundGradient};
    }
  }

  /* Custom scrollbar (opcjonalne) */
  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  ::-webkit-scrollbar-track {
    background: ${({ theme }) => theme.colors.backgroundSubtle};
  }

  ::-webkit-scrollbar-thumb {
    background: ${({ theme }) => theme.colors.divider};
    border-radius: ${({ theme }) => theme.borderRadius.sm};
    
    &:hover {
      background: ${({ theme }) => theme.colors.textLight};
    }
  }

  /* Focus ring dla accessibility */
  *:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 2px;
  }

  /* Animacje reduce-motion */
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
`;

export default GlobalStyles;
