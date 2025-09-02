import React, { useEffect } from "react";
import { logActivity } from "../api/analytics";
// TODO: Ulepszenie dashboardu, póki co templatka
const Dashboard = () => {
  useEffect(() => {
    // logowanie wizyty na dashboardzie
    (async () => {
      try {
        await logActivity("DASHBOARD_VISIT");
      } catch (e) {
        // cicho ignorujemy błąd logowania aktywności, aby nie psuć UX
        // console.warn("Nie udało się zalogować wizyty na dashboardzie", e);
      }
    })();
  }, []);
  return (
    <div className="container py-5">
      <h2 className="mb-3">Twój dashboard</h2>
      <p className="text-muted">Witamy ponownie! To miejsce na Twoje narzędzia i postępy.</p>
    </div>
  );
};

export default Dashboard;
