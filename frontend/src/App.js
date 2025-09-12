import React from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { CSSTransition, SwitchTransition } from "react-transition-group";
import Navbar from "./components/Navbar";
import QuotesPage from "./pages/QuotesPage";
import PositiveArticlesPage from "./pages/PositiveArticlesPage";
import PositiveGalleryPage from "./pages/PositiveGalleryPage";
import AIchat from "./pages/AIchat";
import MainPage from "./pages/MainPage";
import ToolsPage from "./pages/ToolsPage";
import GratitudeJournalPage from "./pages/GratitudeJournalPage";
import LoginPage from "./pages/Login";
import RegisterPage from "./pages/Register";
import OnboardingPage from "./pages/Onboarding";
import DashboardPage from "./pages/DashboardPage";
import ProgressPage from "./pages/ProgressPage";
import AchievementsPage from "./pages/AchievementsPage";
import SettingsPage from "./pages/SettingsPage";
import HelpPage from "./pages/HelpPage";
import WelcomePanelPage from "./pages/WelcomePanelPage";
import DetoxZonePage from "./pages/DetoxZonePage";
import AIJournalPage from "./pages/AIJournalPage";
import WorryTransformerPage from "./pages/WorryTransformerPage";
import NavigatorSpokojuPage from "./pages/NavigatorSpokojuPage";
import RequireOnboarding from "./components/auth/RequireOnboarding";
import Layout from "./components/layout/Layout";
import AppLayout from "./components/layout/AppLayout";
import "./App.css";
import { AnimatePresence } from "framer-motion";

function AppContent() {
  const location = useLocation();

  // Lista tras które używają AppLayout i nie powinny pokazywać Navbar
  const appLayoutPaths = [
    "/dashboard",
    "/tools",
    "/progress",
    "/achievements",
    "/settings",
    "/help",
    "/gratitude-journal",
    "/detox",
    "/tools/ai-journal",
    "/tools/worry-transformer",
    "/tools/navigator-spokoju",
    "/ai-chat",
  ];
  const shouldShowNavbar = !appLayoutPaths.some((path) =>
    location.pathname.startsWith(path),
  );

  return (
    <div className="App">
      {shouldShowNavbar && <Navbar />}
      <Routes>
        <Route path="/" element={<MainPage />} />

        <Route element={<Layout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/welcome-panel" element={<WelcomePanelPage />} />
          <Route path="/quotes" element={<QuotesPage />} />
          <Route path="/positive-articles" element={<PositiveArticlesPage />} />
          <Route path="/positive-gallery" element={<PositiveGalleryPage />} />
          {/* AI chat przeniesiony do AppLayout */}
        </Route>

        <Route element={<AppLayout />}>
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
            path="/progress"
            element={
              <RequireOnboarding>
                <ProgressPage />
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
            path="/settings"
            element={
              <RequireOnboarding>
                <SettingsPage />
              </RequireOnboarding>
            }
          />
          <Route
            path="/help"
            element={
              <RequireOnboarding>
                <HelpPage />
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
            path="/tools/navigator-spokoju"
            element={
              <RequireOnboarding>
                <NavigatorSpokojuPage />
              </RequireOnboarding>
            }
          />
          <Route
            path="/ai-chat"
            element={
              <RequireOnboarding>
                <AIchat />
              </RequireOnboarding>
            }
          />
        </Route>
      </Routes>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
