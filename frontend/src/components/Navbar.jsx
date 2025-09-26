import React, { useState, useEffect } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  {
    label: "Strona główna",
    to: { pathname: "/", hash: "#hero" },
    type: "navlink",
  },
  { label: "Pamięć AI", to: "/#memory", type: "link" },
  { label: "Grywalizacja", to: "/#features", type: "link" },
  { label: "Ścieżki", to: "/#path-selection", type: "link" },
];

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { authTokens, profile, onboardingCompleted, logoutUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const scrollLockClass = "scroll-lock";

    const toggleScrollLock = (shouldLock) => {
      const { body, documentElement } = document;
      if (shouldLock) {
        body.classList.add(scrollLockClass);
        documentElement.classList.add(scrollLockClass);
      } else {
        body.classList.remove(scrollLockClass);
        documentElement.classList.remove(scrollLockClass);
      }
    };

    toggleScrollLock(isMenuOpen);

    return () => toggleScrollLock(false);
  }, [isMenuOpen]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    if (isMenuOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1200) {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const handleLogout = () => {
    logoutUser();
    closeMenu();
    navigate("/");
  };

  const renderNavItem = (item, variant) => {
    if (item.type === "navlink") {
      return (
        <NavLink
          end
          to={item.to}
          className={({ isActive }) =>
            [
              "nav-link",
              variant === "mobile" && "mobile-drawer__link",
              isActive && "active",
            ]
              .filter(Boolean)
              .join(" ")
          }
          onClick={variant === "mobile" ? closeMenu : undefined}
        >
          {item.label}
        </NavLink>
      );
    }

    return (
      <Link
        to={item.to}
        className={`nav-link${
          variant === "mobile" ? " mobile-drawer__link" : ""
        }`}
        onClick={variant === "mobile" ? closeMenu : undefined}
      >
        {item.label}
      </Link>
    );
  };

  const renderAuthActions = (variant) => {
    const onboardingClasses = [
      "nav-cta-onboarding",
      "btn",
      "btn-sm",
      "rounded-pill",
    ];

    if (variant !== "mobile") {
      onboardingClasses.push("ms-3");
    }

    return (
      <div
        className={`login-button-container${
          variant === "mobile" ? " mobile-drawer__actions" : ""
        }`}
      >
        {profile ? (
          <button
            className="nav-cta btn btn-sm rounded-pill"
            onClick={handleLogout}
          >
            Wyloguj się
          </button>
        ) : (
          <Link
            to="/login"
            className="nav-cta btn btn-sm rounded-pill"
            onClick={variant === "mobile" ? closeMenu : undefined}
          >
            Zaloguj się
          </Link>
        )}
        {authTokens && onboardingCompleted === false && (
          <Link
            to="/onboarding"
            className={onboardingClasses.join(" ")}
            onClick={variant === "mobile" ? closeMenu : undefined}
          >
            Wybierz swoją ścieżkę
          </Link>
        )}
      </div>
    );
  };

  return (
    <>
      <header
        id="header"
        className={scrolled ? "fixed-top header-scrolled" : "fixed-top"}
      >
        <div className="container site-header__inner">
          <h1 className="logo m-0">
            <Link to="/" className="brand-link text-decoration-none">
              <img
                src="/mindhaven_no_text.png"
                alt="MindHaven logo"
                className="brand-logo"
              />
              <span>MindHaven by Marek Lewandowski</span>
            </Link>
          </h1>

          <nav id="navbar" className="navbar desktop-nav">
            <ul className="menu-items d-flex align-items-center">
              {NAV_ITEMS.map((item) => (
                <li key={item.label}>{renderNavItem(item)}</li>
              ))}
              <li>{renderAuthActions()}</li>
            </ul>
          </nav>

          <button
            type="button"
            className="drawer-toggle"
            aria-label="Otwórz menu"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsMenuOpen(true)}
          >
            <i className="bi bi-list"></i>
          </button>
        </div>
      </header>

      <div
        id="mobile-navigation"
        className={`mobile-drawer${isMenuOpen ? " open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu nawigacyjne"
      >
        <div className="mobile-drawer__content">
          <div className="mobile-drawer__header">
            <Link to="/" className="mobile-drawer__brand" onClick={closeMenu}>
              <img
                src="/mindhaven_no_text.png"
                alt="Logo MindHaven"
                className="mobile-drawer__logo"
              />
              <span className="mobile-drawer__brand-text">
                MindHaven by Marek Lewandowski
              </span>
            </Link>
            <button
              type="button"
              className="mobile-drawer__close"
              aria-label="Zamknij menu"
              onClick={closeMenu}
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>

          <nav className="mobile-drawer__nav">
            <ul>
              {NAV_ITEMS.map((item) => (
                <li key={`${item.label}-mobile`}>
                  {renderNavItem(item, "mobile")}
                </li>
              ))}
            </ul>
          </nav>

          {renderAuthActions("mobile")}
        </div>
      </div>

      {isMenuOpen && (
        <div className="mobile-drawer__overlay" onClick={closeMenu} />
      )}
    </>
  );
};

export default Navbar;
