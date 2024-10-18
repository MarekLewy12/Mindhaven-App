import React, { useContext } from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { CSSTransition, SwitchTransition } from "react-transition-group";
import Header from "./components/Header";
import Greeting from "./components/Greeting";
import Hero from "./components/Hero";
import InspirationalQuotes from "./components/Quotes";
import PositiveArticles from "./components/PositiveArticles";
import PositiveGallery from "./components/PositiveGallery";
import AIchat from "./pages/AIchat";
import "./App.css";
import AIChatSection from "./components/AichatSection";
import { UserContext } from "./context/UserContext";

function AppContent() {
  const location = useLocation();
  const { name, mood } = useContext(UserContext);

  return (
    <div className="App">
      <Header />
      <SwitchTransition mode="out-in">
        <CSSTransition key={location.pathname} classNames="fade" timeout={400}>
          <Routes location={location}>
            <Route
              path="/"
              element={
                <div className="main-content">
                  <Hero />
                  <div className="container-fluid text-center">
                    <Greeting />
                    {name && mood && (
                      <>
                        <InspirationalQuotes />
                        <PositiveArticles />
                        <PositiveGallery />
                        <AIChatSection />
                      </>
                    )}
                  </div>
                </div>
              }
            />
            <Route path="/ai-chat" element={<AIchat />} />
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
