import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import OazaSpokojuWelcomePanel from "../components/welcome/OazaSpokojuWelcomePanel";

const WelcomePanelPage = () => {
  const navigate = useNavigate();
  const { profile } = useAuth();

  const handleProceed = () => {
    localStorage.setItem("welcomePanelSeen", "true");
    navigate("/dashboard", { replace: true });
  };

  // TODO: dodać logikę if/else do wyboru panelu

  const userName = profile ? profile.username : "Podróżniku";

  return (
    <div className="welcome-panel-page">
      <OazaSpokojuWelcomePanel userName={userName} onProceed={handleProceed} />
    </div>
  );
};

export default WelcomePanelPage;
