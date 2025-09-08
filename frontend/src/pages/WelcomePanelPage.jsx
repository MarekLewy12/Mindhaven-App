import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axiosInstance from "../api/axiosInstance";
import { logActivity } from "../api/analytics";
import OazaSpokojuWelcomePanel from "../components/welcome/OazaSpokojuWelcomePanel";
import PewnyKrokWelcomePanel from "../components/welcome/PewnyKrokWelcomePanel";
import SztukaOptymizmuWelcomePanel from "../components/welcome/SztukaOptymizmuWelcomePanel";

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

  const renderWelcomePanel = () => {
    const pathCodeName = profile?.path_selection?.path?.code_name;
    const userName = profile ? profile.username : "Podróżniku";

    switch (pathCodeName) {
      case "PEWNY_KROK":
        return (
          <PewnyKrokWelcomePanel
            userName={userName}
            onProceed={handleProceed}
          />
        );
      case "SZTUKA_OPTYMIZMU":
        return (
          <SztukaOptymizmuWelcomePanel
            userName={userName}
            onProceed={handleProceed}
          />
        );
      case "OAZA_SPOKOJU":
      default:
        return (
          <OazaSpokojuWelcomePanel
            userName={userName}
            onProceed={handleProceed}
          />
        );
    }
  };

  if (!profile) {
    return <div>Ładowanie...</div>;
  }

  const pageClass =
    profile?.path_selection?.path?.code_name.toLowerCase() + "-page" ||
    "oaza-page";

  return <div className={pageClass}>{renderWelcomePanel()}</div>;
};

export default WelcomePanelPage;
