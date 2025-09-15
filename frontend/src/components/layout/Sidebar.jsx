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

const Sidebar = ({ dashboardData, onOpenMemory, onOpenChat }) => {
  const { logoutUser } = useAuth();
  const navigate = useNavigate();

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

  const handleLogout = () => {
    logoutUser();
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
                    onClick={onOpenMemory}
                    aria-label="Pamięć ścieżki"
                  >
                    <Brain size={16} />
                    <span>Pamięć</span>
                  </button>
                  <button
                    type="button"
                    className="sidebar-memory-btn"
                    onClick={onOpenChat}
                    aria-label="Twoja Przestrzeń Rozmowy (Ctrl+Shift+K)"
                    title="Otwórz rozmowę (Ctrl+Shift+K)"
                  >
                    <MessageSquareHeart size={16} />
                    <span>Rozmowa</span>
                  </button>
                </div>
              </div>

              {dashboardData?.gamification && (
                <div className="sidebar-xp-progress">
                  {dashboardData.gamification.variant_type ===
                    "POINTS_AND_LEVELS" && (
                    <>
                      <div className="d-flex justify-content-between align-items-center mb-2 xp-info">
                        <small className="level-name">
                          {(dashboardData.gamification.level_name || "Poziom") +
                            " " +
                            (dashboardData.gamification.current_level ?? 1)}
                        </small>
                        <small className="xp-numbers">
                          {Math.max(
                            0,
                            Number(dashboardData.gamification.xp_current || 0)
                          ).toLocaleString("pl-PL")}{" "}
                          /{" "}
                          {Math.max(
                            1,
                            Number(dashboardData.gamification.xp_needed || 1)
                          ).toLocaleString("pl-PL")}{" "}
                          XP
                        </small>
                      </div>
                      <div className="sidebar-progress-bar">
                        <motion.div
                          className="progress-fill"
                          initial={{ width: 0 }}
                          animate={{
                            width: `${Math.min(
                              100,
                              Math.round(
                                (Math.max(
                                  0,
                                  Number(
                                    dashboardData.gamification.xp_current || 0
                                  )
                                ) /
                                  Math.max(
                                    1,
                                    Number(
                                      dashboardData.gamification.xp_needed || 1
                                    )
                                  )) *
                                  100
                              )
                            )}%`,
                          }}
                          transition={{ duration: 1, ease: "easeOut" }}
                        />
                      </div>
                    </>
                  )}
                </div>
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
