import React, { useState, useEffect } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ArrowRightCircle } from "lucide-react";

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

  const openMenu = () => {
    setIsMenuOpen(true);
    document.body.style.overflow = "hidden";
  };
  const closeMenu = () => {
    setIsMenuOpen(false);
    document.body.style.overflow = "auto";
  };

  const handleLogout = () => {
    logoutUser();
    closeMenu();
    navigate("/");
  };

  return (
    <header
      id="header"
      className={scrolled ? "fixed-top header-scrolled" : "fixed-top"}
    >
      <div className="container d-flex align-items-center justify-content-between">
        <h1 className="logo m-0">
          <Link to="/" className="brand-link text-decoration-none">
            <img
              src="positive_new_logo.png"
              alt="Positive! logo"
              className="brand-logo"
            />
            <span>Positive! by Marek Lewandowski</span>
          </Link>
        </h1>

        <button
          className="mobile-nav-toggle bg-transparent border-0"
          aria-label="Otwórz menu"
          onClick={openMenu}
        >
          <i className="bi bi-list"></i>
        </button>

        {isMenuOpen && (
          <div className="mobile-nav-overlay" onClick={closeMenu} />
        )}

        <nav
          id="navbar"
          className={`navbar ${isMenuOpen ? "mobile-nav-active" : ""}`}
        >
          {isMenuOpen && (
            <button
              className="close-mobile-menu"
              onClick={closeMenu}
              aria-label="Zamknij menu"
            >
              <i className="bi bi-x"></i>
            </button>
          )}

          <ul className="menu-items d-flex align-items-center">
            <li>
              <NavLink end to="/" className="nav-link" onClick={closeMenu}>
                Strona główna
              </NavLink>
            </li>
            <li>
              <Link to="/#about" className="nav-link" onClick={closeMenu}>
                O badaniu
              </Link>
            </li>
            <li>
              <Link
                to="/#path-selection"
                className="nav-link"
                onClick={closeMenu}
              >
                Ścieżki do wyboru
              </Link>
            </li>
            <li>
              <NavLink to="/ai-chat" className="nav-link" onClick={closeMenu}>
                AI Chat
              </NavLink>
            </li>

            <li>
              <div className="login-button-container">
                {profile ? (
                  // Jeżeli użytkownik ma profil - przycisk wylogowania
                  <button
                    className="nav-cta btn btn-sm rounded-pill"
                    onClick={handleLogout}
                  >
                    Wyloguj się
                  </button>
                ) : (
                  // Jeżeli użytkownik nie ma profilu - przycisk logowania
                  <Link
                    to="/login"
                    className="nav-cta btn btn-sm rounded-pill"
                    onClick={closeMenu}
                  >
                    Zaloguj się
                  </Link>
                )}
                {authTokens && onboardingCompleted === false && (
                  // Jeżeli użytkownik nie przeszedł onboardingu - przycisk wyboru ścieżki
                  <Link
                    to="/onboarding"
                    className="nav-cta btn btn-sm rounded-pill btn-warning text-dark ms-3"
                    onClick={closeMenu}
                  >
                    Wybierz swoją ścieżkę
                    <ArrowRightCircle className="icon ms-1" />
                  </Link>
                )}
              </div>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
