import React from "react";
import { Nav } from "react-bootstrap";
import { NavLink, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Settings,
  LogOut,
  Award,
  BarChart2,
  BookOpen,
  Wrench,
  MemoryStick,
  Brain,
  MessageSquareHeart,
  MessageSquare,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import UserProfileWidget from "../dashboard/UserProfileWidget";

const navigationItems = [
  {
    to: "/dashboard",
    icon: LayoutDashboard,
    label: "Panel główny",
  },
  {
    to: "/tools",
    icon: Wrench,
    label: "Twoje narzędzia",
  },
];

const Sidebar = ({ dashboardData, onOpenMemory, onOpenChat, onNavigate }) => {
  const { logoutUser } = useAuth();
  const navigate = useNavigate();

  // --- dane gamifikacji do pasków i narracji ---
  const gam = dashboardData?.gamification;

  const xpForCurrent = Number(gam?.xp_for_current_level ?? 0);
  const xpForNext = Number(gam?.xp_for_next_level ?? 1);
  const xpNow = Number(gam?.xp_current ?? 0);
  const xpRel = Math.max(0, xpNow - xpForCurrent);
  const xpNeed = Math.max(1, xpForNext - xpForCurrent);
  const capped = xpForNext <= xpForCurrent;
  const xpPercent = capped
    ? 100
    : Math.min(100, Math.round((xpRel / xpNeed) * 100));

  // Narracja
  const story = gam?.story_progress;
  const storyPercent = React.useMemo(() => {
    const p = story?.progress_in_chapter;
    if (!p) return null;
    if (typeof p.percent === "number") {
      return Math.max(0, Math.min(100, Math.round(p.percent)));
    }
    const done = Number(p.steps_completed ?? 0);
    const total = Number(p.total_steps ?? 0);
    return total > 0 ? Math.min(100, Math.round((done / total) * 100)) : null;
  }, [story]);

  // Mini-odznaki
  const recentBadges = Array.isArray(gam?.recent_badges)
    ? gam.recent_badges.slice(0, 3)
    : [];

  const getGamificationNavItem = () => {
    const variantType = dashboardData?.gamification?.variant_type;

    switch (variantType) {
      case "POINTS_AND_LEVELS":
        return { to: "/progress", label: "Postępy", icon: BarChart2 };
      case "NARRATIVE_JOURNEY":
        return { to: "/journey", label: "Podróż", icon: BookOpen };
      case "BADGES_AND_ACHIEVEMENTS":
      default:
        return { to: "/achievements", label: "Osiągnięcia", icon: Award };
    }
  };

  const applicationItems = [
    getGamificationNavItem(),
    {
      to: "/settings",
      icon: Settings,
      label: "Ustawienia",
    },
  ];

  const runNavigateCallback = () => {
    if (typeof onNavigate === "function") {
      onNavigate();
    }
  };

  const handleLogout = () => {
    logoutUser();
    runNavigateCallback();
    navigate("/", { replace: true });
  };

  const renderNavItem = (item, index) => {
    const Icon = item.icon;
    return (
      <li key={item.to}>
        <NavLink
          to={item.to}
          className={({ isActive }) =>
            `nav-link d-flex align-items-center gap-3 px-3 py-3 rounded-3 sidebar-nav-item ${
              isActive ? "active" : ""
            }`
          }
          onClick={runNavigateCallback}
        >
          <Icon size={20} />
          <span>{item.label}</span>
        </NavLink>
      </li>
    );
  };

  const pathName = dashboardData?.user?.path_name || "Wybierz ścieżkę";
  const pathEmoji = (() => {
    const code = dashboardData?.user?.path_code_name || "";
    switch (code) {
      case "OAZA_SPOKOJU":
        return "🌿";
      case "PEWNY_KROK":
        return "💪";
      case "SZTUKA_OPTYMIZMU":
        return "🎨";
      default:
        return "✨";
    }
  })();

  return (
    <div className="sidebar">
      <div className="sidebar-content">
        <div className="sidebar-profile-section">
          {dashboardData?.user && (
            <div className="mb-3">
              <div className="text-center mb-3">
                <img
                  src={
                    dashboardData.user.avatar_url || "/mindhaven_no_text.png"
                  }
                  alt={`Awatar ${dashboardData.user.display_name || "użytkownika"}`}
                  className="sidebar-avatar"
                />
                <h5 className="sidebar-username">
                  {dashboardData.user.display_name || "Witaj!"}
                </h5>
                <div className="sidebar-path-badge">
                  <span className="path-emoji">{pathEmoji}</span>
                  <span className="path-name">{pathName}</span>
                </div>
                <div className="mt-2 sidebar-quick-actions">
                  <button
                    type="button"
                    className="sidebar-memory-btn"
                    onClick={() => {
                      if (typeof onOpenMemory === "function") {
                        onOpenMemory();
                      }
                      runNavigateCallback();
                    }}
                    aria-label="Pamięć ścieżki"
                  >
                    <Brain size={16} />
                    <span>Pamięć</span>
                  </button>
                  <button
                    type="button"
                    className="sidebar-memory-btn"
                    onClick={() => {
                      if (typeof onOpenChat === "function") {
                        onOpenChat();
                      }
                      runNavigateCallback();
                    }}
                    aria-label="Twoja Przestrzeń Rozmowy (Ctrl+Shift+K)"
                    title="Otwórz rozmowę (Ctrl+Shift+K)"
                  >
                    <MessageSquareHeart size={16} />
                    <span>Rozmowa</span>
                  </button>
                </div>
              </div>

              {dashboardData?.gamification && (
                <>
                  {/* XP Progress dla POINTS_AND_LEVELS */}
                  {dashboardData.gamification.variant_type ===
                    "POINTS_AND_LEVELS" && (
                    <div className="sidebar-xp-progress">
                      <div className="d-flex justify-content-between align-items-center mb-2 xp-info">
                        <small className="level-name">
                          {(gam.level_name || "Poziom") +
                            " " +
                            (gam.current_level ?? 1)}
                        </small>
                        <small className="xp-numbers">
                          {xpRel.toLocaleString("pl-PL")} /{" "}
                          {xpNeed.toLocaleString("pl-PL")} XP
                        </small>
                      </div>
                      <div className="sidebar-progress-bar">
                        <motion.div
                          className="progress-fill"
                          initial={{ width: 0 }}
                          animate={{ width: `${xpPercent}%` }}
                          transition={{ duration: 1, ease: "easeOut" }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Narrative Progress - bezpośrednio bez dodatkowej karty */}
                  {gam?.variant_type === "NARRATIVE_JOURNEY" && story && (
                    <div
                      className={`sidebar-narrative-progress theme-${dashboardData?.user?.path_code_name?.toLowerCase()}`}
                    >
                      <div className="narrative-header mb-2">
                        <div className="d-flex align-items-center gap-2">
                          <BookOpen size={14} className="narrative-icon" />
                          <small className="level-name">Twoja Podróż</small>
                        </div>
                      </div>
                      <div className="narrative-chapter mb-2">
                        <div className="chapter-title">
                          Rozdział {story?.current_chapter?.chapter_number}
                        </div>
                        <div className="chapter-name">
                          {story?.current_chapter?.title}
                        </div>
                      </div>
                      {storyPercent !== null && (
                        <div className="narrative-progress-container mb-2">
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <small className="progress-label">Postęp</small>
                            <small className="progress-percent">
                              {storyPercent}%
                            </small>
                          </div>
                          <div
                            className="sidebar-progress-bar narrative-progress-bar"
                            aria-label="Postęp w rozdziale"
                          >
                            <motion.div
                              className="progress-fill narrative-progress-fill"
                              initial={{ width: 0 }}
                              animate={{ width: `${storyPercent}%` }}
                              transition={{ duration: 1, ease: "easeOut" }}
                            />
                          </div>
                        </div>
                      )}
                      <button
                        className="narrative-continue-btn"
                        onClick={() => navigate("/journey")}
                      >
                        <span>Kontynuuj fabułę</span>
                      </button>
                    </div>
                  )}

                  {/* Badges Section - osobno */}
                  {recentBadges.length > 0 && (
                    <div className="sidebar-badges-section">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <small className="level-name">Odznaki</small>
                        <NavLink
                          to="/achievements"
                          className="text-decoration-none"
                        >
                          <small>Pokaż wszystkie</small>
                        </NavLink>
                      </div>
                      <div className="d-flex gap-2">
                        {recentBadges.map((b, i) => (
                          <img
                            key={i}
                            src={b.icon_url}
                            alt={b.name}
                            title={b.name}
                            className="sidebar-badge-icon"
                            style={{ width: 28, height: 28, borderRadius: 6 }}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        <div className="sidebar-navigation">
          <Nav as="ul" className="flex-column">
            {navigationItems.map((item, index) => renderNavItem(item, index))}
          </Nav>
        </div>

        <div className="sidebar-application mt-auto">
          <Nav as="ul" className="flex-column">
            {applicationItems.map((item, index) =>
              renderNavItem(item, navigationItems.length + index)
            )}
            <li>
              <button
                onClick={handleLogout}
                className="nav-link d-flex align-items-center gap-3 px-3 py-3 rounded-3 sidebar-nav-item logout-btn w-100 text-start"
              >
                <LogOut size={20} />
                <span>Wyloguj się</span>
              </button>
            </li>
          </Nav>
        </div>
      </div>
    </div>
  );
};

export default React.memo(Sidebar);
