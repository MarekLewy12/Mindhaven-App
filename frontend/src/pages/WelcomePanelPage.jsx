import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axiosInstance from "../api/axiosInstance";
import { logActivity } from "../api/analytics";
import OazaSpokojuWelcomePanel from "../components/welcome/OazaSpokojuWelcomePanel";

const WelcomePanelPage = () => {
  const navigate = useNavigate();
  const { profile, markWelcomeAsSeen } = useAuth();

  // Logowanie wyświetlenia panelu powitalnego
  useEffect(() => {
    logActivity("WELCOME_PANEL_VIEW");
  }, []);

  const handleProceed = async () => {
    try {
      // wysłanie na endpoint informacji o tym, że użytkownik zobaczył panel powitalny
      await axiosInstance.patch("/profile/", { has_seen_welcome_panel: true });
      markWelcomeAsSeen(); // aktualizacja stanu
      navigate("/dashboard", { replace: true }); // przerzucenie użytkownika na dashboard
    } catch (error) {
      console.error("Błąd podczas oznaczania panelu jako zobaczony:", error);
      // Pozostań na panelu powitalnym i pokaż komunikat, by uniknąć pętli przekierowań
      alert(
        "Nie udało się zapisać informacji o panelu powitalnym. Spróbuj ponownie."
      );
    }
  };

  const userName = profile ? profile.username : "Podróżniku";

  return (
    <div className="oaza-page">
      <OazaSpokojuWelcomePanel userName={userName} onProceed={handleProceed} />
    </div>
  );
};

export default WelcomePanelPage;
