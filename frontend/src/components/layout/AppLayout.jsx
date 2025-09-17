import React, { useCallback, useEffect, useState } from "react";
import { Outlet, useNavigate, useLocation, useOutlet } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../api/axiosInstance";
import Sidebar from "./Sidebar";
import "./AppLayout.css";
import FragmentsDrawer from "../memory/FragmentsDrawer";
import ChatDrawer from "../chat/ChatDrawer";
import {
  getMemoryFragments,
  pinMemoryFragment,
  unpinMemoryFragment,
  deleteMemoryFragment,
  clearAllMemoryFragments,
} from "../../api/aiJournalService";

const AppLayout = () => {
  const location = useLocation();
  const outlet = useOutlet();
  const navigate = useNavigate();
  const { welcomePanelSeen } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // Usunięto starą trasę "/ai-chat"; wszystkie elementy layoutu renderujemy bez warunków
  const [memoryOpen, setMemoryOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [memoryLoading, setMemoryLoading] = useState(false);
  const [fragments, setFragments] = useState([]);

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
    [navigate]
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

  const refreshFragments = useCallback(async () => {
    setMemoryLoading(true);
    try {
      const path = dashboardData?.user?.path_code_name;
      const data = await getMemoryFragments({ path, limit: 50 });
      setFragments(Array.isArray(data) ? data : data?.results || data || []);
    } catch (e) {
      console.error("getMemoryFragments error", e);
    } finally {
      setMemoryLoading(false);
    }
  }, [dashboardData]);

  const handleToggleMemory = async () => {
    if (memoryOpen) {
      setMemoryOpen(false);
    } else {
      setMemoryOpen(true);
      await refreshFragments();
    }
  };

  const openPathChat = useCallback(() => {
    setChatOpen(true);
  }, []);
  const closePathChat = useCallback(() => setChatOpen(false), []);

  // Globalny skrót: Ctrl+Shift+K (lub Cmd+Shift+K) – otwórz rozmowę
  useEffect(() => {
    const onKey = (e) => {
      const t = e.target;
      const tag = (t?.tagName || "").toLowerCase();
      const isEditing =
        tag === "input" || tag === "textarea" || t?.isContentEditable;
      if (isEditing) return;
      if (
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        (e.key === "k" || e.key === "K")
      ) {
        e.preventDefault();
        setChatOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handlePin = async (id) => {
    try {
      await pinMemoryFragment(id);
      await refreshFragments();
    } catch (e) {}
  };
  const handleUnpin = async (id) => {
    try {
      await unpinMemoryFragment(id);
      await refreshFragments();
    } catch (e) {}
  };
  const handleDelete = async (id) => {
    try {
      await deleteMemoryFragment(id);
      await refreshFragments();
    } catch (e) {}
  };
  const handleClearAll = async () => {
    try {
      if (!window.confirm("Na pewno usunąć całą pamięć tej ścieżki?")) return;
      await clearAllMemoryFragments();
      await refreshFragments();
    } catch (e) {}
  };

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
        <Sidebar
          dashboardData={dashboardData}
          onOpenMemory={handleToggleMemory}
          onOpenChat={openPathChat}
        />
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
            <Sidebar
              dashboardData={dashboardData}
              onOpenMemory={handleToggleMemory}
              onOpenChat={openPathChat}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <main className="main-content">
        {!dashboardData ? (
          <div
            className="content-wrapper"
            style={{ display: "grid", placeItems: "center", height: "100%" }}
          >
            <div className="loading-spinner"></div>
          </div>
        ) : (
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
                  openPathChat,
                }}
              />
            </motion.div>
          </AnimatePresence>
        )}
      </main>
      <>
        <AnimatePresence>
          {memoryOpen && (
            <motion.div
              className="aj-drawer-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMemoryOpen(false)}
            />
          )}
        </AnimatePresence>
        <FragmentsDrawer
          open={memoryOpen}
          onClose={() => setMemoryOpen(false)}
          fragments={fragments}
          onPin={handlePin}
          onUnpin={handleUnpin}
          onDelete={handleDelete}
          onClearAll={handleClearAll}
          loading={memoryLoading}
        />

        {/* Chat drawer */}
        <AnimatePresence>
          {chatOpen && (
            <motion.div
              className="aj-drawer-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closePathChat}
            />
          )}
        </AnimatePresence>
        <ChatDrawer
          open={chatOpen}
          onClose={closePathChat}
          pathCode={dashboardData?.user?.path_code_name}
        />
      </>
    </div>
  );
};

export default AppLayout;
