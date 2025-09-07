import React from "react";
import { Nav } from "react-bootstrap";
import { NavLink, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Wrench,
  BarChart3,
  Award,
  Settings,
  HelpCircle,
  LogOut,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import UserProfileWidget from "../dashboard/UserProfileWidget";

const Sidebar = ({ dashboardData }) => {
  const { logoutUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate("/", { replace: true });
  };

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
    {
      to: "/progress",
      icon: BarChart3,
      label: "Moje postępy",
    },
    {
      to: "/achievements",
      icon: Award,
      label: "Osiągnięcia",
    },
  ];

  const applicationItems = [
    {
      to: "/settings",
      icon: Settings,
      label: "Ustawienia",
    },
    {
      to: "/help",
      icon: HelpCircle,
      label: "Pomoc",
    },
  ];

  const renderNavItem = (item, index) => {
    const Icon = item.icon;
    return (
      <motion.li
        key={item.to}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: index * 0.1 }}
      >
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
      </motion.li>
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
    <motion.div
      className="sidebar"
      initial={{ opacity: 0, x: -100 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4 }}
    >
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
            <motion.li
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.3,
                delay: (navigationItems.length + applicationItems.length) * 0.1,
              }}
            >
              <button
                onClick={handleLogout}
                className="nav-link d-flex align-items-center gap-3 px-3 py-3 rounded-3 sidebar-nav-item logout-btn w-100 text-start"
              >
                <LogOut size={20} />
                <span>Wyloguj się</span>
              </button>
            </motion.li>
          </Nav>
        </div>
      </div>
    </motion.div>
  );
};

export default Sidebar;
