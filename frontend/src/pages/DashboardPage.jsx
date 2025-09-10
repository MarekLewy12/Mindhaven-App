import React, { useState } from "react";
import { Spinner, Alert } from "react-bootstrap";
import { useOutletContext, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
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

  const { dashboardData } = useOutletContext();

  const [error, setError] = useState(null);

  React.useEffect(() => {
    if (welcomePanelSeen === false) {
      navigate("/welcome-panel", {
        replace: true,
        state: {
          pathCodeName: dashboardData?.user?.path_code_name || null,
          userName: dashboardData?.user?.display_name || null,
        },
      });
    }
  }, [welcomePanelSeen, navigate, dashboardData]);

  const themeClassName = dashboardData?.user?.path_code_name
    ? `theme-${dashboardData.user.path_code_name.toLowerCase()}`
    : "theme-default";

  if (!dashboardData) {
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
          pathCodeName={dashboardData?.user?.path_code_name}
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
          className="mb-4"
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
