import React, { useState } from "react";
import { Spinner, Alert } from "react-bootstrap";
import { useOutletContext, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import GamificationWidget from "../components/dashboard/GamificationWidget";
import ToolsShortcutWidget from "../components/dashboard/ToolsShortcutWidget";
import RecentActivityWidget from "../components/dashboard/RecentActivityWidget";
import ChatHeroCard from "../components/dashboard/ChatHeroCard";
import CommonToolsStrip from "../components/welcome/CommonToolsStrip";
import DetoxPromoCard from "../components/detox/DetoxPromoCard";
import "../components/dashboard/styles/Dashboard.css";

const DashboardPage = () => {
  const navigate = useNavigate();
  const { welcomePanelSeen } = useAuth();

  const outlet = useOutletContext();
  const { dashboardData, openPathChat } = outlet || {};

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
    <div className={`${themeClassName} dashboard-page-new`}>
      <div className="dashboard-page-wrapper">
        <DashboardHeader
          userName={dashboardData?.user?.display_name}
          gamificationData={dashboardData?.gamification}
          pathCodeName={dashboardData?.user?.path_code_name}
        />

        {/* Chat hero as primary, inviting entry point */}
        <div className="mb-3">
          <ChatHeroCard onOpen={openPathChat} />
        </div>

        <div className="dashboard-grid-2 mb-4">
          <div>
            <GamificationWidget gamification={dashboardData?.gamification} />
          </div>

          <div>
            <ToolsShortcutWidget tools={dashboardData?.tools} />
          </div>
        </div>

        <div className="mb-4">
          <div className="mb-3">
            <DetoxPromoCard />
          </div>
          <CommonToolsStrip variant="dashboard" />
        </div>

        <div className="mb-4">
          <RecentActivityWidget activities={dashboardData?.recent_activities} />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
