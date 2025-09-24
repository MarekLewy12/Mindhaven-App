import React from "react";
import { Alert } from "react-bootstrap";
import { useOutletContext, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import ToolsShortcutWidget from "../components/dashboard/ToolsShortcutWidget";
import RecentActivityWidget from "../components/dashboard/RecentActivityWidget";
import DashboardSkeleton from "../components/dashboard/DashboardSkeleton";
import MVPToolsPlaceholders from "../components/dashboard/MVPToolsPlaceholders";
import DailyRitualsSection from "../components/dashboard/DailyRitualsSection";
import SimpleMoodCompass from "../components/dashboard/SimpleMoodCompass";
import ProgressHighlightCard from "../components/dashboard/ProgressHighlightCard";
import "../components/dashboard/styles/Dashboard.css";

const DashboardPage = () => {
  const navigate = useNavigate();
  const { welcomePanelSeen } = useAuth();

  const outlet = useOutletContext();
  const {
    dashboardData,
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

        {/* Układ dwóch kolumn */}
        <div className="dashboard-two-column-layout">
          {/* Lewa kolumna - główne centrum działania */}
          <div className="dashboard-left-column">
            <ProgressHighlightCard
              stats={dashboardData?.stats}
              gamification={dashboardData?.gamification}
              pathCodeName={dashboardData?.user?.path_code_name}
              recentActivities={dashboardData?.recent_activities}
            />

            {/* Narzędzia MVP+ - placeholdery */}
            <MVPToolsPlaceholders />

            {/* Rytuały Codzienne - zgrupowane DetoxPromo + GratitudePromo */}
            <DailyRitualsSection />
          </div>

          {/* Prawa kolumna - informacje w pigułce */}
          <div className="dashboard-right-column">
            <SimpleMoodCompass userName={dashboardData?.user?.display_name} />

            <ToolsShortcutWidget tools={dashboardData?.tools} />

            <div className="recent-activity-sticky">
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
      </div>
    </div>
  );
};

export default DashboardPage;
