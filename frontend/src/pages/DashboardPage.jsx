// src/pages/DashboardPage.jsx

import React, { useEffect, useState, useCallback } from "react";
import { Container, Row, Col, Spinner, Alert, Button } from "react-bootstrap";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../api/axiosInstance";
import { useNavigate } from "react-router-dom";
import { logActivity } from "../api/analytics";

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

        try {
          await logActivity("DASHBOARD_VISIT");
        } catch (logError) {
          console.warn(
            "Nie udało się zalogować wizyty na dashboardzie:",
            logError
          );
        }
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
    <Container fluid="lg" className="py-4 py-md-5">
      <h1 className="visually-hidden">Twój Dashboard - Aplikacja MindHaven</h1>
      <Row className="g-4">
        {/* === LEWA KOLUMNA (PANEL BOCZNY) === */}
        <Col md={4} lg={3}>
          <div className="p-3 border rounded bg-light mb-3">
            [Miejsce na Profil i Poziom]
          </div>
          <div className="p-3 border rounded bg-light mb-3">
            [Miejsce na Kluczowe Statystyki]
          </div>
          <div className="p-3 border rounded bg-light">
            [Miejsce na Myśl Dnia]
          </div>
        </Col>

        {/* === PRAWA KOLUMNA (GŁÓWNA TREŚĆ) === */}
        <Col md={8} lg={9}>
          <div className="p-3 border rounded bg-white mb-4">
            [Miejsce na Powitanie i Widget Grywalizacji]
          </div>
          <div className="p-3 border rounded bg-white mb-4">
            [Miejsce na Twoje Narzędzia]
          </div>
          <div className="p-3 border rounded bg-white">
            [Miejsce na Ostatnią Aktywność]
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default DashboardPage;
