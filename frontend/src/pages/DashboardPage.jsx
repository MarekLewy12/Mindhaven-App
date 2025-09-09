import React, { useEffect, useState, useCallback } from "react";
import { Spinner, Alert, Button } from "react-bootstrap";
import { useAuth } from "../context/AuthContext";
import axiosInstance from "../api/axiosInstance";
import { useNavigate, useOutletContext } from "react-router-dom";
import { logActivity } from "../api/analytics";
import { motion } from "framer-motion";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import GamificationWidget from "../components/dashboard/GamificationWidget";
import ToolsShortcutWidget from "../components/dashboard/ToolsShortcutWidget";
import RecentActivityWidget from "../components/dashboard/RecentActivityWidget";
import CommonToolsStrip from "../components/welcome/CommonToolsStrip";
import DetoxPromoCard from "../components/detox/DetoxPromoCard";
import "../components/dashboard/styles/Dashboard.css";

const DashboardPage = () => {
  const navigate = useNavigate();
  const { welcomePanelSeen } = useAuth();
  const outletContext = useOutletContext();
  const dashboardData = outletContext?.dashboardData;
  const [error, setError] = useState(null);
  const [refetchTrigger, setRefetchTrigger] = useState(0);

  const fetchDashboardData = useCallback(
    async (signal) => {
      try {
        setError(null);
        const response = await axiosInstance.get("/dashboard/", { signal });

        logActivity("DASHBOARD_VISIT").catch(() => {});

        setRefetchTrigger((prev) => prev + 1);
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
      }
    },
    [navigate]
  );

  useEffect(() => {
    if (welcomePanelSeen === false) {
      navigate("/welcome-panel", {
        replace: true,
        state: {
          pathCodeName: dashboardData?.user?.path_code_name || null,
          userName: dashboardData?.user?.display_name || null,
        },
      });
    } else if (welcomePanelSeen === true && dashboardData) {
      const controller = new AbortController();
      fetchDashboardData(controller.signal);

      return () => {
        controller.abort();
      };
    }
  }, [welcomePanelSeen, navigate, fetchDashboardData, dashboardData]);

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

  if (welcomePanelSeen === null || !dashboardData) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: "60vh" }}
      >
        <Spinner animation="border" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-5">
        <Alert variant="danger">{error}</Alert>
        <Button onClick={() => fetchDashboardData()}>Spróbuj ponownie</Button>
      </div>
    );
  }

  return (
    <motion.div
      className={`${themeClassName} dashboard-page-new`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="dashboard-page-wrapper">
        <DashboardHeader
          userName={dashboardData?.user?.display_name}
          gamificationData={dashboardData?.gamification}
        />

        <div className="dashboard-grid-2 mb-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <GamificationWidget gamification={dashboardData?.gamification} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <ToolsShortcutWidget tools={dashboardData?.tools} />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className={`mb-4 ${themedPageClass}`}
        >
          <div className="mb-3">
            <DetoxPromoCard />
          </div>
          <CommonToolsStrip variant="dashboard" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="mb-4"
        >
          <RecentActivityWidget activities={dashboardData?.recent_activities} />
        </motion.div>
      </div>
    </motion.div>
  );
};

export default DashboardPage;
