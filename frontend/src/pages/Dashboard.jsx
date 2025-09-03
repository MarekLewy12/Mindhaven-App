import React, { useEffect } from "react";
import { logActivity } from "../api/analytics";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const DashboardPage = () => {
  const navigate = useNavigate();
  const { welcomePanelSeen, profile } = useAuth();

  useEffect(() => {
    if (welcomePanelSeen === false) {
      navigate("/welcome-panel", { replace: true });
    }
  }, [welcomePanelSeen, navigate]);

  useEffect(() => {
    if (welcomePanelSeen === true) {
      (async () => {
        try {
          await logActivity("DASHBOARD_VISIT");
        } catch (e) {
          // ciche ignorowanie błędów
        }
      })();
    }
  }, [welcomePanelSeen]);

  if (welcomePanelSeen === null) {
    return <div>Ładowanie danych...</div>;
  }

  if (welcomePanelSeen === false) {
    return null;
  }

  return (
    <div className="container py-5">
      <h2 className="mb-3">Twój dashboard</h2>
      <p className="text-muted">Witaj {profile?.username}!</p>
    </div>
  );
};

export default DashboardPage;
