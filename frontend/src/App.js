import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  useLocation,
  Navigate,
} from "react-router-dom";
import { CSSTransition, SwitchTransition } from "react-transition-group";
import Navbar from "./components/Navbar";
import MainPage from "./pages/MainPage";
import ToolsPage from "./pages/ToolsPage";
import GratitudeJournalPage from "./pages/GratitudeJournalPage";
import LoginPage from "./pages/Login";
import RegisterPage from "./pages/Register";
import OnboardingPage from "./pages/Onboarding";
import DashboardPage from "./pages/DashboardPage";
import AchievementsPage from "./pages/AchievementsPage";
import JourneyPage from "./pages/JourneyPage";
import ProgressPage from "./pages/ProgressPage";
import SettingsPage from "./pages/SettingsPage";
import WelcomePanelPage from "./pages/WelcomePanelPage";
import DetoxZonePage from "./pages/DetoxZonePage";
import AIJournalPage from "./pages/AIJournalPage";
import WorryTransformerPage from "./pages/WorryTransformerPage";
import EvidenceVaultPage from "./pages/EvidenceVaultPage";
import PerspectiveGeneratorPage from "./pages/PerspectiveGeneratorPage";
import TrenerPewnosciPage from "./pages/TrenerPewnosciPage";
import KultywatorNadzieiPage from "./pages/KultywatorNadzieiPage";
import NavigatorSpokojuPage from "./pages/NavigatorSpokojuPage";
import SuccessVaultPage from "./pages/SuccessVaultPage";
import ActionPlanPage from "./pages/ActionPlanPage";
import AffirmationGeneratorPage from "./pages/AffirmationGeneratorPage";
import PasswordResetConfirmPage from "./pages/PasswordResetConfirmPage.jsx";
import RequireOnboarding from "./components/auth/RequireOnboarding";
import Layout from "./components/layout/Layout";
import AppLayout from "./components/layout/AppLayout";
import AnimatedOutlet from "./components/layout/AnimatedOutlet";
import NotificationContainer from "./components/notifications/NotificationContainer";
import ScrollToTop from "./components/layout/ScrollToTop";
import { ThemeProvider } from "./context/ThemeContext";
import GlobalStyles from "./GlobalStyles";
import "./App.css";
import "./styles/themes/dark-mode/oaza-spokoju-dark.css";
import "./styles/themes/dark-mode/pewny-krok-dark.css";
import "./styles/themes/dark-mode/sztuka-optymizmu-dark.css";
import { useAuth } from "./context/AuthContext";

const LandingRoute = ({
  authTokens,
  onboardingCompleted,
  setActiveSection,
}) => {
  if (authTokens) {
    if (onboardingCompleted === null) {
      return (
        <div className="app-loading-placeholder">
          Trwa ładowanie Twojego konta…
        </div>
      );
    }

    const targetPath = onboardingCompleted ? "/dashboard" : "/onboarding";
    return <Navigate to={targetPath} replace />;
  }

  return <MainPage setActiveSection={setActiveSection} />;
};

function AppContent() {
  const location = useLocation();
  const [activeSection, setActiveSection] = useState(null);
  const { authTokens, onboardingCompleted } = useAuth();

  useEffect(() => {
    if (location.pathname !== "/" || !location.hash) return;
    const target = document.querySelector(location.hash);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [location.hash, location.pathname]);

  // Lista tras które używają AppLayout i nie powinny pokazywać Navbar
  const appLayoutPaths = [
    "/dashboard",
    "/tools",
    "/achievements",
    "/progress",
    "/journey",
    "/settings",
    "/gratitude-journal",
    "/detox",
    "/tools/ai-journal",
    "/tools/worry-transformer",
    "/tools/navigator-spokoju",
    "/tools/trener-pewnosci",
    "/tools/skarbiec-dowodow",
    "/tools/kultywator-nadziei",
    "/tools/generator-perspektyw",
    "/tools/success-vault",
    "/tools/action-plans",
  ];
  const shouldShowNavbar = !appLayoutPaths.some((path) =>
    location.pathname.startsWith(path)
  );

  return (
    <div className="App">
      <ScrollToTop />
      {shouldShowNavbar && <Navbar activeSection={activeSection} />}
      <NotificationContainer />
      <Routes>
        <Route
          path="/"
          element={
            <LandingRoute
              authTokens={authTokens}
              onboardingCompleted={onboardingCompleted}
              setActiveSection={setActiveSection}
            />
          }
        />

        <Route element={<Layout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/welcome-panel" element={<WelcomePanelPage />} />
          <Route
            path="/reset-password/:uid/:token"
            element={<PasswordResetConfirmPage />}
          />
        </Route>

        <Route element={<AppLayout />}>
          <Route element={<AnimatedOutlet />}>
            <Route
              path="/dashboard"
              element={
                <RequireOnboarding>
                  <DashboardPage />
                </RequireOnboarding>
              }
            />
            <Route
              path="/tools"
              element={
                <RequireOnboarding>
                  <ToolsPage />
                </RequireOnboarding>
              }
            />
            <Route
              path="/achievements"
              element={
                <RequireOnboarding>
                  <AchievementsPage />
                </RequireOnboarding>
              }
            />
            <Route
              path="/progress"
              element={
                <RequireOnboarding>
                  <ProgressPage />
                </RequireOnboarding>
              }
            />
            <Route
              path="/journey"
              element={
                <RequireOnboarding>
                  <JourneyPage />
                </RequireOnboarding>
              }
            />
            <Route
              path="/settings"
              element={
                <RequireOnboarding>
                  <SettingsPage />
                </RequireOnboarding>
              }
            />
            <Route
              path="/gratitude-journal"
              element={
                <RequireOnboarding>
                  <GratitudeJournalPage />
                </RequireOnboarding>
              }
            />
            <Route
              path="/tools/gratitude-journal"
              element={
                <RequireOnboarding>
                  <GratitudeJournalPage />
                </RequireOnboarding>
              }
            />
            <Route
              path="/detox"
              element={
                <RequireOnboarding>
                  <DetoxZonePage />
                </RequireOnboarding>
              }
            />
            <Route
              path="/tools/ai-journal"
              element={
                <RequireOnboarding>
                  <AIJournalPage />
                </RequireOnboarding>
              }
            />
            <Route
              path="/tools/worry-transformer"
              element={
                <RequireOnboarding>
                  <WorryTransformerPage />
                </RequireOnboarding>
              }
            />
            <Route
              path="/tools/skarbiec-dowodow"
              element={
                <RequireOnboarding>
                  <EvidenceVaultPage />
                </RequireOnboarding>
              }
            />
            <Route
              path="/tools/generator-perspektyw"
              element={
                <RequireOnboarding>
                  <PerspectiveGeneratorPage />
                </RequireOnboarding>
              }
            />
            <Route
              path="/tools/navigator-spokoju"
              element={
                <RequireOnboarding>
                  <NavigatorSpokojuPage />
                </RequireOnboarding>
              }
            />
            <Route
              path="/tools/trener-pewnosci"
              element={
                <RequireOnboarding>
                  <TrenerPewnosciPage />
                </RequireOnboarding>
              }
            />
            <Route
              path="/tools/kultywator-nadziei"
              element={
                <RequireOnboarding>
                  <KultywatorNadzieiPage />
                </RequireOnboarding>
              }
            />
            <Route
              path="/tools/success-vault"
              element={
                <RequireOnboarding>
                  <SuccessVaultPage />
                </RequireOnboarding>
              }
            />
            <Route
              path="/tools/action-plans"
              element={
                <RequireOnboarding>
                  <ActionPlanPage />
                </RequireOnboarding>
              }
            />
            <Route
              path="/tools/affirmation-generator"
              element={
                <RequireOnboarding>
                  <AffirmationGeneratorPage />
                </RequireOnboarding>
              }
            />
          </Route>
        </Route>
      </Routes>
    </div>
  );
}

function App() {
  return (
    <Router>
      <ThemeProvider>
        <GlobalStyles />
        <AppContent />
      </ThemeProvider>
    </Router>
  );
}

export default App;
