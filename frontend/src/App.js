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
import WelcomePanelPage from "./pages/WelcomePanelPage";
import RequireOnboarding from "./components/auth/RequireOnboarding";
import Layout from "./components/layout/Layout";
import "./App.css";

function AppContent() {
  const location = useLocation();
  return (
    <div className="App">
      <Navbar />
      <SwitchTransition mode="out-in">
        <CSSTransition
          key={location.pathname}
          classNames="fade"
          timeout={500}
          onExited={() => setTimeout(() => window.scrollTo(0, 0), 0)}
        >
          <Routes location={location}>
            <Route path="/" element={<MainPage />} />

            {/* Layoutem (odstęp od navbara) */}
            <Route element={<Layout />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route
                path="/dashboard"
                element={
                  <RequireOnboarding>
                    <DashboardPage />
                  </RequireOnboarding>
                }
              />
              <Route path="/onboarding" element={<OnboardingPage />} />
              <Route
                path="/tools"
                element={
                  <RequireOnboarding>
                    <ToolsPage />
                  </RequireOnboarding>
                }
              />
              <Route path="/quotes" element={<QuotesPage />} />
              <Route
                path="/positive-articles"
                element={<PositiveArticlesPage />}
              />
              <Route
                path="/positive-gallery"
                element={<PositiveGalleryPage />}
              />
              <Route path="/ai-chat" element={<AIchat />} />
              <Route
                path="/gratitude-journal"
                element={
                  <RequireOnboarding>
                    <GratitudeJournalPage />
                  </RequireOnboarding>
                }
              />
              <Route path="/welcome-panel" element={<WelcomePanelPage />} />
            </Route>
          </Routes>
        </CSSTransition>
      </SwitchTransition>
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
