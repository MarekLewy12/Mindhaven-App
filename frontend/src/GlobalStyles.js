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

  /* Legacy dark-mode styles migrated from themes.css */
  body.dark-mode {
    background-color: var(--bg-primary);
    color: var(--text-primary);
  }

  body.dark-mode .card,
  body.dark-mode .Card {
    background-color: var(--bg-card);
    border-color: var(--border-color);
    color: var(--text-primary);
  }

  body.dark-mode .card:hover,
  body.dark-mode .Card:hover {
    background-color: var(--bg-card-hover);
  }

  body.dark-mode input,
  body.dark-mode textarea,
  body.dark-mode select,
  body.dark-mode .form-control {
    background-color: var(--bg-input);
    border-color: var(--border-color);
    color: var(--text-primary);
  }

  body.dark-mode input:focus,
  body.dark-mode textarea:focus,
  body.dark-mode select:focus,
  body.dark-mode .form-control:focus {
    background-color: var(--bg-tertiary);
    border-color: var(--accent);
    color: var(--text-primary);
  }

  body.dark-mode input::placeholder,
  body.dark-mode textarea::placeholder {
    color: var(--text-muted);
  }

  body.dark-mode .btn-primary {
    background: var(--accent-gradient);
    border: none;
    color: #f8fafc;
    box-shadow: 0 12px 28px rgba(37, 99, 235, 0.35);
  }

  body.dark-mode .btn-primary:hover,
  body.dark-mode .btn-primary:focus {
    filter: brightness(1.08);
    box-shadow: 0 16px 36px rgba(37, 99, 235, 0.4);
    color: #ffffff;
  }

  body.dark-mode .btn-primary i {
    color: inherit;
  }

  body.dark-mode .btn-secondary {
    color: #e2e8f0;
    border-color: rgba(148, 163, 184, 0.4);
    background: rgba(15, 23, 42, 0.4);
    box-shadow: 0 10px 20px rgba(15, 23, 42, 0.45);
  }

  body.dark-mode .btn-secondary:hover,
  body.dark-mode .btn-secondary:focus {
    color: #ffffff;
    background: linear-gradient(135deg, rgba(96, 165, 250, 0.8), rgba(59, 130, 246, 0.75));
    border-color: rgba(148, 163, 184, 0.6);
    box-shadow: 0 14px 32px rgba(37, 99, 235, 0.35);
  }

  body.dark-mode .modal-content {
    background-color: var(--bg-card);
    border-color: var(--border-color);
    color: var(--text-primary);
  }

  body.dark-mode .modal-header {
    border-bottom-color: var(--border-color);
  }

  body.dark-mode .modal-footer {
    border-top-color: var(--border-color);
  }

  body.dark-mode .text-muted {
    color: var(--text-muted) !important;
  }

  body.dark-mode .text-secondary {
    color: var(--text-secondary) !important;
  }

  body.dark-mode a {
    color: var(--accent);
  }

  body.dark-mode a:hover {
    color: var(--accent-hover);
  }

  body.dark-mode .sidebar {
    background-color: var(--bg-secondary);
    border-right-color: var(--border-color);
  }

  body.dark-mode .sidebar-username {
    color: var(--text-primary);
  }

  body.dark-mode .sidebar-path-badge {
    background-color: var(--bg-tertiary);
    color: var(--text-primary);
  }

  body.dark-mode .sidebar-memory-btn {
    background-color: var(--bg-tertiary);
    color: var(--text-primary);
    border-color: var(--border-color);
  }

  body.dark-mode .sidebar-memory-btn:hover {
    background-color: var(--bg-card-hover);
    border-color: var(--accent);
    color: var(--accent);
  }

  body.dark-mode .sidebar-nav-item {
    color: var(--text-secondary);
  }

  body.dark-mode .sidebar-nav-item:hover {
    background-color: var(--bg-tertiary);
    color: var(--text-primary);
  }

  body.dark-mode .sidebar-nav-item.active {
    background-color: var(--accent-light);
    color: var(--accent);
  }

  body.dark-mode .sidebar-xp-progress {
    background-color: var(--bg-tertiary);
  }

  body.dark-mode .sidebar-progress-bar {
    background-color: var(--bg-primary);
  }

  body.dark-mode .progress-fill {
    background: var(--accent-gradient);
  }

  body.dark-mode .dashboard-hero-full {
    background: linear-gradient(135deg, var(--bg-secondary), var(--bg-tertiary));
  }

  body.dark-mode .hero-full-title h1 {
    color: var(--text-primary);
  }

  body.dark-mode .user-name-highlight {
    background: var(--accent-gradient);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  body.dark-mode .hero-full-tagline {
    color: var(--text-secondary);
  }

  body.dark-mode .meta-chip {
    background-color: var(--bg-tertiary);
    color: var(--text-secondary);
    border-color: var(--border-color);
  }

  body.dark-mode .tool-card {
    background-color: var(--bg-card);
    border-color: var(--border-color);
  }

  body.dark-mode .tool-card:hover {
    background-color: var(--bg-card-hover);
    border-color: var(--accent);
    box-shadow: 0 8px 20px rgba(94, 234, 212, 0.15);
  }

  body.dark-mode .tool-title {
    color: var(--text-primary);
  }

  body.dark-mode .tool-description {
    color: var(--text-secondary);
  }

  body.dark-mode .tools-benefit-item {
    background-color: var(--bg-card);
    border-color: var(--border-color);
  }

  body.dark-mode .tools-benefit-item:hover {
    background-color: var(--bg-card-hover);
    border-color: var(--accent);
  }

  body.dark-mode .tools-benefit-icon {
    background-color: var(--bg-tertiary);
    border-color: var(--border-color);
  }

  body.dark-mode .tools-benefit-text {
    color: var(--text-primary);
  }

  body.dark-mode .level-name {
    color: var(--text-primary);
  }

  body.dark-mode .xp-numbers {
    color: var(--text-secondary);
  }

  body.dark-mode .recent-activity-widget {
    background-color: var(--bg-card);
    border-color: var(--border-color);
  }

  body.dark-mode .activity-item {
    background-color: var(--bg-tertiary);
    border-color: var(--border-color);
  }

  body.dark-mode .activity-item:hover {
    background-color: var(--bg-card-hover);
  }

  body.dark-mode .activity-title {
    color: var(--text-primary);
  }

  body.dark-mode .activity-time {
    color: var(--text-muted);
  }

  body.dark-mode .gratitude-journal-page,
  body.dark-mode .journey-page,
  body.dark-mode .progress-page,
  body.dark-mode .wizard-container,
  body.dark-mode .tool-page,
  body.dark-mode .settings-page,
  body.dark-mode .alert,
  body.dark-mode .list-group-item,
  body.dark-mode .badge-card,
  body.dark-mode .memory-card {
    background-color: var(--bg-card);
    border-color: var(--border-color);
    color: var(--text-primary);
  }

  body.dark-mode .memory-card:hover,
  body.dark-mode .badge-card:hover,
  body.dark-mode .list-group-item:hover {
    background-color: var(--bg-card-hover);
    border-color: var(--accent);
  }

  body.dark-mode .badge-name,
  body.dark-mode .level-name,
  body.dark-mode .activity-title {
    color: var(--text-primary);
  }

  body.dark-mode .badge-description,
  body.dark-mode .tool-description,
  body.dark-mode .hero-full-tagline,
  body.dark-mode .meta-chip,
  body.dark-mode .xp-numbers,
  body.dark-mode .activity-time {
    color: var(--text-secondary);
  }

  body.dark-mode .wizard-card,
  body.dark-mode .tool-card-main,
  body.dark-mode .journey-chapter,
  body.dark-mode .progress-card,
  body.dark-mode .settings-card {
    background-color: var(--bg-card);
    border-color: var(--border-color);
  }

  body.dark-mode .wizard-step {
    background-color: var(--bg-tertiary);
    border-color: var(--border-color);
  }

  body.dark-mode .wizard-step.active {
    background-color: var(--accent-light);
    border-color: var(--accent);
  }

  body.dark-mode ::-webkit-scrollbar {
    width: 12px;
    height: 12px;
  }

  body.dark-mode ::-webkit-scrollbar-track {
    background: var(--bg-secondary);
  }

  body.dark-mode ::-webkit-scrollbar-thumb {
    background: var(--bg-tertiary);
    border-radius: 6px;
  }

  body.dark-mode ::-webkit-scrollbar-thumb:hover {
    background: var(--border-color-hover);
  }

  body.dark-mode .alert-success {
    background-color: rgba(52, 211, 153, 0.1);
    border-color: var(--accent);
    color: var(--accent);
  }

  body.dark-mode .alert-danger {
    background-color: rgba(239, 68, 68, 0.1);
    border-color: #ef4444;
    color: #fca5a5;
  }

  body.dark-mode .alert-warning {
    background-color: rgba(251, 191, 36, 0.1);
    border-color: #fbbf24;
    color: #fde68a;
  }

  body.dark-mode .alert-info {
    background-color: rgba(59, 130, 246, 0.1);
    border-color: #3b82f6;
    color: #93c5fd;
  }

  body.dark-mode .dropdown-menu {
    background-color: var(--bg-card);
    border-color: var(--border-color);
  }

  body.dark-mode .dropdown-item {
    color: var(--text-primary);
  }

  body.dark-mode .dropdown-item:hover {
    background-color: var(--bg-tertiary);
    color: var(--accent);
  }

  body.dark-mode .tooltip-inner {
    background-color: var(--bg-tertiary);
    color: var(--text-primary);
  }

  body.dark-mode .tooltip .arrow::before {
    border-top-color: var(--bg-tertiary);
  }

  body.dark-mode .progress {
    background-color: var(--bg-tertiary);
  }

  body.dark-mode .progress-bar {
    background: var(--accent-gradient);
  }

  body.dark-mode .table {
    color: var(--text-primary);
  }

  body.dark-mode .table-striped tbody tr:nth-of-type(odd) {
    background-color: var(--bg-tertiary);
  }

  body.dark-mode .table-hover tbody tr:hover {
    background-color: var(--bg-card-hover);
  }

  body.dark-mode .list-group-item {
    background-color: var(--bg-card);
    border-color: var(--border-color);
    color: var(--text-primary);
  }

  body.dark-mode .list-group-item:hover {
    background-color: var(--bg-card-hover);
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
