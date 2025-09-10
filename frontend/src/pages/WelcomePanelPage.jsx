import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axiosInstance from "../api/axiosInstance";
import { logActivity } from "../api/analytics";
import OazaSpokojuWelcomePanel from "../components/welcome/OazaSpokojuWelcomePanel";
import PewnyKrokWelcomePanel from "../components/welcome/PewnyKrokWelcomePanel";
import SztukaOptymizmuWelcomePanel from "../components/welcome/SztukaOptymizmuWelcomePanel";
import { pathCodeToPageClass } from "../utils/pathTheme.ts";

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
        "Nie udało się zapisać informacji o panelu powitalnym. Spróbuj ponownie.",
      );
    }
  };

  if (!profile) {
    return <div>Ładowanie...</div>;
  }

  const pathCodeName = profile?.path_code_name || "OAZA_SPOKOJU";
  const userName = profile?.username || "Użytkowniku";

  const renderWelcomePanel = () => {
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

  const pageClass = pathCodeToPageClass(pathCodeName);

  return <div className={pageClass}>{renderWelcomePanel()}</div>;
};

export default WelcomePanelPage;
