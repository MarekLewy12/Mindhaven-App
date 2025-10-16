import React, { useCallback, useEffect, useRef, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../api/axiosInstance";
import Sidebar from "./Sidebar";
import "./AppLayout.css";
import FragmentsDrawer from "../memory/FragmentsDrawer";
import ChatDrawer from "../chat/ChatDrawer";
import MoodHistoryDrawer from "../mood/MoodHistoryDrawer";
import {
  getMemoryFragments,
  pinMemoryFragment,
  unpinMemoryFragment,
  deleteMemoryFragment,
  clearAllMemoryFragments,
} from "../../api/aiJournalService";
import { getMoodHistory } from "../../api/moodService";
import { useNotification } from "../../context/NotificationContext";

const AppLayout = () => {
  const navigate = useNavigate();
  const { welcomePanelSeen } = useAuth();
  const { addNotification } = useNotification();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [memoryOpen, setMemoryOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatSession, setChatSession] = useState(null);
  const [memoryLoading, setMemoryLoading] = useState(false);
  const [fragments, setFragments] = useState([]);
  const [moodHistoryOpen, setMoodHistoryOpen] = useState(false);
  const [moodHistory, setMoodHistory] = useState([]);
  const [moodHistoryLoading, setMoodHistoryLoading] = useState(false);
  const hasDashboardDataRef = useRef(false);
  const dashboardDataRef = useRef(null);

  const notifyGamificationChanges = useCallback(
    (prevGamification, nextGamification) => {
      if (!prevGamification || !nextGamification) {
        return;
      }

      const prevXp = Number(prevGamification.xp_current ?? 0);
      const nextXp = Number(nextGamification.xp_current ?? 0);
      if (!Number.isNaN(prevXp) && !Number.isNaN(nextXp) && nextXp > prevXp) {
        const gainedXp = nextXp - prevXp;
        addNotification(`Zdobyto ${gainedXp} XP!`, "success");
      }

      const prevLevel = Number(
        prevGamification.current_level ?? prevGamification.level ?? 0
      );
      const nextLevel = Number(
        nextGamification.current_level ?? nextGamification.level ?? 0
      );
      if (
        !Number.isNaN(prevLevel) &&
        !Number.isNaN(nextLevel) &&
        nextLevel > prevLevel
      ) {
        addNotification(`Awans na poziom ${nextLevel}!`, "success");
      }

      const prevBadges = Array.isArray(prevGamification.recent_badges)
        ? prevGamification.recent_badges
        : [];
      const nextBadges = Array.isArray(nextGamification.recent_badges)
        ? nextGamification.recent_badges
        : [];

      if (nextBadges.length) {
        const prevKeys = new Set(
          prevBadges
            .map(
              (badge) => badge?.id ?? badge?.slug ?? badge?.code ?? badge?.name
            )
            .filter(Boolean)
        );

        nextBadges.forEach((badge) => {
          const key = badge?.id ?? badge?.slug ?? badge?.code ?? badge?.name;
          if (key && !prevKeys.has(key)) {
            addNotification(
              `Nowa odznaka: ${badge.name || "zdobyto osiągnięcie"}!`,
              "success"
            );
          }
        });
      }

      const prevChapterNumber =
        prevGamification.story_progress?.current_chapter?.chapter_number;
      const nextChapter =
        nextGamification.story_progress?.current_chapter?.chapter_number;

      if (
        typeof nextChapter === "number" &&
        (typeof prevChapterNumber !== "number" ||
          nextChapter > prevChapterNumber)
      ) {
        const chapterTitle =
          nextGamification.story_progress?.current_chapter?.title;
        const titleSuffix = chapterTitle ? `: ${chapterTitle}` : "";
        addNotification(
          `Nowy rozdział odblokowany - ${nextChapter}${titleSuffix}!`,
          "info"
        );
      }
    },
    [addNotification]
  );

  const fetchDashboardData = useCallback(
    async ({ signal, silent = false } = {}) => {
      if (!silent) {
        setLoadError(null);
      }
      setLoading(true);
      try {
        const response = await axiosInstance.get("/dashboard/", { signal });
        const previousGamification = hasDashboardDataRef.current
          ? dashboardDataRef.current?.gamification
          : null;
        const nextData = response.data;

        if (previousGamification && nextData?.gamification) {
          notifyGamificationChanges(
            previousGamification,
            nextData.gamification
          );
        }

        setDashboardData(nextData);
        dashboardDataRef.current = nextData;
        hasDashboardDataRef.current = true;
        setLoadError(null);
      } catch (err) {
        if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
          return;
        }
        if (err.response?.status === 401) {
          navigate("/login", { replace: true });
          return;
        }
        const message =
          "Nie udało się pobrać danych panelu. Spróbuj ponownie później.";
        setLoadError(message);
        if (!silent || !hasDashboardDataRef.current) {
          addNotification(message, "error");
        }
      } finally {
        setLoading(false);
      }
    },
    [navigate, addNotification, notifyGamificationChanges]
  );

  const refetchDashboardData = useCallback(
    () => fetchDashboardData(),
    [fetchDashboardData]
  );

  // Ciche odświeżenie (bez globalnego spinnera i bez unmountu contentu)
  const refetchDashboardDataSilent = useCallback(
    () => fetchDashboardData({ silent: true }),
    [fetchDashboardData]
  );

  useEffect(() => {
    if (welcomePanelSeen !== null) {
      const controller = new AbortController();
      fetchDashboardData({ signal: controller.signal });
      return () => {
        controller.abort();
      };
    }
  }, [welcomePanelSeen, fetchDashboardData]);

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  const themeClassName = dashboardData?.user?.path_code_name
    ? `theme-${dashboardData.user.path_code_name.toLowerCase()}`
    : "theme-default";

  useEffect(() => {
    const { classList } = document.body;
    const previousThemeClasses = Array.from(classList).filter((cls) =>
      cls.startsWith("theme-")
    );

    previousThemeClasses.forEach((cls) => classList.remove(cls));
    if (themeClassName) {
      classList.add(themeClassName);
    }

    return () => {
      if (themeClassName) {
        classList.remove(themeClassName);
      }
    };
  }, [themeClassName]);

  const refreshFragments = useCallback(async () => {
    setMemoryLoading(true);
    try {
      const pathCode = dashboardData?.user?.path_code_name;
      const data = await getMemoryFragments({
        pathCode: pathCode ? pathCode.toUpperCase() : undefined,
        limit: 50,
      });
      setFragments(Array.isArray(data) ? data : data?.results || data || []);
    } catch (e) {
      addNotification(
        "Nie udało się załadować pamięci ścieżki. Spróbuj ponownie później.",
        "error"
      );
    } finally {
      setMemoryLoading(false);
    }
  }, [dashboardData, addNotification]);

  const handleToggleMemory = async () => {
    if (memoryOpen) {
      setMemoryOpen(false);
    } else {
      setMemoryOpen(true);
      await refreshFragments();
    }
  };

  const openPathChat = useCallback(() => {
    const pathCode = dashboardData?.user?.path_code_name;
    if (!pathCode) {
      addNotification(
        "Najpierw wybierz ścieżkę, aby rozpocząć rozmowę z Asystentem.",
        "warning"
      );
      return;
    }
    setChatOpen(true);
  }, [dashboardData, addNotification]);
  const closePathChat = useCallback(() => setChatOpen(false), []);

  const openMoodHistory = useCallback(async () => {
    setMoodHistoryOpen(true);
    setMoodHistoryLoading(true);
    try {
      const history = await getMoodHistory();
      setMoodHistory(history);
    } catch (error) {
      console.error("Błąd pobierania historii nastrojów:", error);
      setMoodHistory([]);
    } finally {
      setMoodHistoryLoading(false);
    }
  }, []);

  const closeMoodHistory = useCallback(() => setMoodHistoryOpen(false), []);

  useEffect(() => {
    if (!dashboardData?.user?.path_code_name && chatSession) {
      setChatSession(null);
    }
    if (
      chatSession &&
      dashboardData?.user?.path_code_name &&
      chatSession.path_code &&
      chatSession.path_code !== dashboardData.user.path_code_name.toUpperCase()
    ) {
      setChatSession(null);
    }
  }, [dashboardData?.user?.path_code_name, chatSession]);

  const handleChatSessionChange = useCallback((sessionPayload) => {
    setChatSession(sessionPayload);
  }, []);

  const handleChatSessionClear = useCallback(() => {
    setChatSession(null);
  }, []);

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
        openPathChat();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openPathChat]);

  const handlePin = async (id) => {
    try {
      await pinMemoryFragment(id);
      await refreshFragments();
    } catch (e) {
      addNotification(
        "Nie udało się przypiąć wpisu w pamięci. Spróbuj ponownie.",
        "error"
      );
    }
  };
  const handleUnpin = async (id) => {
    try {
      await unpinMemoryFragment(id);
      await refreshFragments();
    } catch (e) {
      addNotification(
        "Nie udało się odpiąć wpisu w pamięci. Spróbuj ponownie.",
        "error"
      );
    }
  };
  const handleDelete = async (id) => {
    try {
      await deleteMemoryFragment(id);
      await refreshFragments();
    } catch (e) {
      addNotification(
        "Nie udało się usunąć wpisu w pamięci. Spróbuj ponownie.",
        "error"
      );
    }
  };
  const handleClearAll = async () => {
    try {
      if (!window.confirm("Na pewno usunąć całą pamięć tej ścieżki?")) return;
      await clearAllMemoryFragments();
      await refreshFragments();
    } catch (e) {
      addNotification(
        "Nie udało się wyczyścić pamięci ścieżki. Spróbuj ponownie.",
        "error"
      );
    }
  };

  return (
    <div className={`app-layout ${themeClassName}`}>
      <div className="mobile-header d-xl-none">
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

      {sidebarOpen && (
        <div className="mobile-overlay d-xl-none" onClick={closeSidebar} />
      )}

      <div
        className={`sidebar-wrapper d-none d-xl-block ${sidebarOpen ? "mobile-open" : ""}`}
      >
        <Sidebar
          dashboardData={dashboardData}
          onOpenMemory={handleToggleMemory}
          onOpenChat={openPathChat}
        />
      </div>

      <div
        className={`mobile-sidebar d-xl-none ${sidebarOpen ? "open" : ""}`}
        aria-hidden={sidebarOpen ? "false" : "true"}
        inert={sidebarOpen ? undefined : ""}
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
          onNavigate={closeSidebar}
        />
      </div>

      <main className="main-content">
        <div className="content-wrapper">
          <Outlet
            context={{
              dashboardData,
              refetchDashboardData,
              refetchDashboardDataSilent,
              openPathChat,
              openMoodHistory,
              isDashboardLoading: loading,
              dashboardError: loadError,
            }}
          />
        </div>
      </main>
      <>
        {memoryOpen && (
          <div
            className="aj-drawer-overlay"
            onClick={() => setMemoryOpen(false)}
          />
        )}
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
        {chatOpen && (
          <div className="aj-drawer-overlay" onClick={closePathChat} />
        )}
        <ChatDrawer
          open={chatOpen}
          onClose={closePathChat}
          pathCode={dashboardData?.user?.path_code_name}
          session={chatSession}
          onSessionChange={handleChatSessionChange}
          onSessionClear={handleChatSessionClear}
        />

        {/* Mood history drawer */}
        {moodHistoryOpen && (
          <div className="aj-drawer-overlay" onClick={closeMoodHistory} />
        )}
        <MoodHistoryDrawer
          open={moodHistoryOpen}
          onClose={closeMoodHistory}
          moodHistory={moodHistory}
          loading={moodHistoryLoading}
        />
      </>
    </div>
  );
};

export default AppLayout;
