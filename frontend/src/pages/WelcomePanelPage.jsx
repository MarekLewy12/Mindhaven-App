import React from "react";
import { useNavigate } from "react-router-dom";

const WelcomePanelPage = () => {
  const navigate = useNavigate();

  const handleProceed = () => {
    localStorage.setItem("welcomePanelSeen", "true"); // zapis, że użytkownik widział panel powitalny
    navigate("/dashboard", { replace: true }); // przekierowanie do dashboardu
  };

  return (
    <div style={{ padding: "2rem", textAlign: "center" }}>
      <h1>Strona powitalna (placeholder)</h1>
      <p>Ten panel powinien wyświetlić się tylko raz!</p>
      <button
        onClick={handleProceed}
        style={{ padding: "10px 20px", fontSize: "1.2rem" }}
      >
        Przejdź do Dashboardu
      </button>
    </div>
  );
};

export default WelcomePanelPage;
