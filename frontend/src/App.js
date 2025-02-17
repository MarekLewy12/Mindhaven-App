import React, { useContext } from "react";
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
import GratitudeJournal from "./components/GratitudeJournal";
import "./App.css";
import { UserContext } from "./context/UserContext";

function AppContent() {
  const location = useLocation();
  const { name, mood } = useContext(UserContext);

  return (
    <div className="App">
      <Navbar />
      <SwitchTransition mode="out-in">
        <CSSTransition
          key={location.pathname}
          classNames="fade"
          timeout={500}
          onExited={() => setTimeout(() => window.scrollTo(0, 0), 0)}
          onEntered={() => {
            if (location.pathname === "/") {
              const event = new Event("scrollToGreeting");
              window.dispatchEvent(event);
            }
          }}
        >
          <Routes location={location}>
            <Route path="/" element={<MainPage />} />
            <Route path="/tools" element={<ToolsPage />} />
            <Route path="/quotes" element={<QuotesPage />} />
            <Route
              path="/positive-articles"
              element={<PositiveArticlesPage />}
            />
            <Route path="/positive-gallery" element={<PositiveGalleryPage />} />
            <Route path="/ai-chat" element={<AIchat />} />
            <Route path="/gratitude-journal" element={<GratitudeJournal />} />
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
