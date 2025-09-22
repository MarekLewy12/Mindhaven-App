import React from "react";
import { Alert } from "react-bootstrap";
import { useOutletContext, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import GamificationWidget from "../components/dashboard/GamificationWidget";
import ToolsShortcutWidget from "../components/dashboard/ToolsShortcutWidget";
import RecentActivityWidget from "../components/dashboard/RecentActivityWidget";
import ChatHeroCard from "../components/dashboard/ChatHeroCard";
import GratitudePromo from "../components/gratitude/GratitudePromo";
import DetoxPromoCard from "../components/detox/DetoxPromoCard";
import DashboardSkeleton from "../components/dashboard/DashboardSkeleton";
import "../components/dashboard/styles/Dashboard.css";

const DashboardPage = () => {
  const navigate = useNavigate();
  const { welcomePanelSeen } = useAuth();

  const outlet = useOutletContext();
  const {
    dashboardData,
    openPathChat,
    isDashboardLoading,
    dashboardError,
    refetchDashboardData,
  } = outlet || {};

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

  const isInitialLoading = isDashboardLoading && !dashboardData;

  if (isInitialLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className={`${themeClassName} dashboard-page-new`}>
      <div className="dashboard-page-wrapper">
        {dashboardError && !dashboardData && (
          <Alert variant="danger" className="mb-3">
            {dashboardError}
            {typeof refetchDashboardData === "function" && (
              <button
                type="button"
                className="btn btn-link p-0 ms-2 align-baseline"
                onClick={() => refetchDashboardData()}
              >
                Spróbuj ponownie
              </button>
            )}
          </Alert>
        )}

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
          <GratitudePromo variant="dashboard" />
        </div>

        <div className="mb-4">
          <RecentActivityWidget
            activities={dashboardData?.recent_activities}
            loading={
              isDashboardLoading &&
              (!Array.isArray(dashboardData?.recent_activities) ||
                dashboardData.recent_activities.length === 0)
            }
          />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
