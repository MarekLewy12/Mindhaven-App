import React, { useEffect, useState, useCallback } from "react";
import { Container, Row, Col, Spinner, Alert, Button } from "react-bootstrap";
import { useAuth } from "../context/AuthContext";
import axiosInstance from "../api/axiosInstance";
import { useNavigate } from "react-router-dom";
import { logActivity } from "../api/analytics";
import UserProfileWidget from "../components/dashboard/UserProfileWidget";
import StatsCardsWidget from "../components/dashboard/StatsCardsWidget";
import QuoteOfTheDayWidget from "../components/dashboard/QuoteOfTheDayWidget";
import GamificationWidget from "../components/dashboard/GamificationWidget";
import ToolsShortcutWidget from "../components/dashboard/ToolsShortcutWidget";
import RecentActivityWidget from "../components/dashboard/RecentActivityWidget";
import CommonToolsStrip from "../components/welcome/CommonToolsStrip";
import "../components/dashboard/styles/Dashboard.css";

const DashboardPage = () => {
  const navigate = useNavigate();
  const { welcomePanelSeen } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = useCallback(
    async (signal) => {
      try {
        setLoading(true);
        setError(null);
        const response = await axiosInstance.get("/dashboard/", { signal });
        setDashboardData(response.data);

        logActivity("DASHBOARD_VISIT").catch(() => {});
      } catch (err) {
        if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
          console.log("Żądanie pobrania danych dashboardu zostało anulowane.");
          return;
        }
        if (err.response?.status === 401) {
          navigate("/login", { replace: true });
          return;
        }
        setError(
          "Nie udało się pobrać danych do Twojego panelu. Spróbuj ponownie."
        );
        console.error("Błąd pobierania danych dashboardu:", err);
      } finally {
        setLoading(false);
      }
    },
    [navigate]
  );

  useEffect(() => {
    if (welcomePanelSeen === false) {
      navigate("/welcome-panel", { replace: true });
    } else if (welcomePanelSeen === true) {
      const controller = new AbortController(); // kontroler do anulowania żądania
      fetchDashboardData(controller.signal);

      return () => {
        controller.abort();
      };
    }
  }, [welcomePanelSeen, navigate, fetchDashboardData]);

  const themeClassName = dashboardData?.user?.path_code_name
    ? `theme-${dashboardData.user.path_code_name.toLowerCase()}`
    : "theme-default";

  const themedPageClass = (() => {
    const code = dashboardData?.user?.path_code_name || "";
    switch (code) {
      case "OAZA_SPOKOJU":
        return "oaza-page";
      case "PEWNY_KROK":
        return "pewny-page";
      case "SZTUKA_OPTYMIZMU":
        return "optymizm-page";
      default:
        return "";
    }
  })();

  if (loading || welcomePanelSeen === null) {
    return (
      <Container
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: "80vh" }}
      >
        <Spinner animation="border" />
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="pt-5 text-center">
        <Alert variant="danger">{error}</Alert>
        <Button onClick={() => fetchDashboardData()}>Spróbuj ponownie</Button>
      </Container>
    );
  }

  return (
    <div className={`${themeClassName} dashboard-page-wrapper`}>
      <Container className="py-4 py-md-5">
        <h1 className="visually-hidden">
          Twój Dashboard - Aplikacja MindHaven
        </h1>
        <Row className="g-4 dashboard-grid">
          {/* === LEWA KOLUMNA (PANEL BOCZNY) === */}
          <Col md={4} lg={3} className="sticky-column dashboard-left">
            <div className="mb-3">
              <UserProfileWidget
                user={dashboardData?.user}
                gamification={dashboardData?.gamification}
              />
            </div>
            <div className="mb-3">
              <StatsCardsWidget stats={dashboardData?.stats} />
            </div>
            <div>
              <QuoteOfTheDayWidget />
            </div>
          </Col>

          {/* === PRAWA KOLUMNA (GŁÓWNA TREŚĆ) === */}
          <Col md={8} lg={9} className="dashboard-right">
            <div className="mb-4">
              <GamificationWidget gamification={dashboardData?.gamification} />
            </div>
            <div className="mb-4">
              <ToolsShortcutWidget tools={dashboardData?.tools} />
            </div>
            <div className={`mb-4 ${themedPageClass}`}>
              <CommonToolsStrip />
            </div>
            <div className="mb-4">
              <RecentActivityWidget
                activities={dashboardData?.recent_activities}
              />
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default DashboardPage;
