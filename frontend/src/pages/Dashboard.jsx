import React, { useEffect } from "react";
import { logActivity } from "../api/analytics";
import { useNavigate } from "react-router-dom";

// TODO: Ulepszenie dashboardu, póki co templatka
const Dashboard = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const welcomeSeen = localStorage.getItem("welcomePanelSeen");

    // Jeśli flaga w localStorage nie istnieje, to znaczy, że user nie widział panelu
    if (!welcomeSeen) {
      // user wraca na stronę powitalną
      navigate("/welcome-panel", { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    // logowanie wizyty na dashboardzie
    (async () => {
      try {
        await logActivity("DASHBOARD_VISIT");
      } catch (e) {
        // ciche ignorowanie błędów
      }
    })();
  }, []);
  return (
    <div className="container py-5">
      <h2 className="mb-3">Twój dashboard</h2>
      <p className="text-muted">
        Witamy ponownie! To miejsce na Twoje narzędzia i postępy.
      </p>
    </div>
  );
};

export default Dashboard;
