import React, { useCallback, useEffect, useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../api/axiosInstance";
import Sidebar from "./Sidebar";
import "./AppLayout.css";

const AppLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { welcomePanelSeen } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const fetchDashboardData = useCallback(
    async (signal) => {
      try {
        setLoading(true);
        const response = await axiosInstance.get("/dashboard/", { signal });
        setDashboardData(response.data);
      } catch (err) {
        if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
          return;
        }
        if (err.response?.status === 401) {
          navigate("/login", { replace: true });
          return;
        }
        console.error("Błąd pobierania danych AppLayout:", err);
      } finally {
        setLoading(false);
      }
    },
    [navigate],
  );

  // Ciche odświeżenie (bez globalnego spinnera i bez unmountu contentu)
  const refetchDashboardDataSilent = useCallback(async () => {
    try {
      const response = await axiosInstance.get("/dashboard/");
      setDashboardData(response.data);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate("/login", { replace: true });
        return;
      }
      console.error("Błąd cichego odświeżenia AppLayout:", err);
    }
  }, [navigate]);

  useEffect(() => {
    if (welcomePanelSeen !== null) {
      const controller = new AbortController();
      fetchDashboardData(controller.signal);
      return () => {
        controller.abort();
      };
    }
  }, [welcomePanelSeen, fetchDashboardData]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  const themeClassName = dashboardData?.user?.path_code_name
    ? `theme-${dashboardData.user.path_code_name.toLowerCase()}`
    : "theme-default";

  if (loading) {
    return (
      <div className="app-layout-loading">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className={`app-layout ${themeClassName}`}>
      <div className="mobile-header d-lg-none">
        <button className="mobile-menu-toggle" onClick={toggleSidebar}>
          <Menu size={24} />
        </button>
        <div className="mobile-logo">
          <img
            src="/mindhaven_no_text.png"
            alt="MindHaven"
            className="mobile-logo-img"
          />
        </div>
      </div>

      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            className="mobile-overlay d-lg-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeSidebar}
          />
        )}
      </AnimatePresence>

      <div
        className={`sidebar-wrapper d-none d-lg-block ${sidebarOpen ? "mobile-open" : ""}`}
      >
        <Sidebar dashboardData={dashboardData} />
      </div>

      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            className="mobile-sidebar d-lg-none"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "tween", duration: 0.3 }}
          >
            <div className="mobile-sidebar-header">
              <button className="mobile-close-btn" onClick={closeSidebar}>
                <X size={24} />
              </button>
            </div>
            <Sidebar dashboardData={dashboardData} />
          </motion.div>
        )}
      </AnimatePresence>

      <main className="main-content">
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            key={location.pathname}
            className="content-wrapper"
            initial={{ opacity: 0, y: 6, scale: 0.995 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.995 }}
            transition={{ duration: 0.38, ease: [0.2, 0.0, 0.0, 1.0] }}
          >
            <Outlet
              context={{
                dashboardData,
                refetchDashboardData: fetchDashboardData,
                refetchDashboardDataSilent,
              }}
            />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

export default AppLayout;
