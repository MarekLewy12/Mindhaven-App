import React, { useState, useEffect } from "react";
import { NavLink, Link } from "react-router-dom";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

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
              <NavLink to="/paths" className="nav-link" onClick={closeMenu}>
                Ścieżki do wyboru
              </NavLink>
            </li>
            <li>
              <NavLink to="/ai-chat" className="nav-link" onClick={closeMenu}>
                AI Chat
              </NavLink>
            </li>
            <li>
              <div className="login-button-container">
                <Link
                  to="/login"
                  className="nav-cta btn btn-sm rounded-pill"
                  onClick={closeMenu}
                >
                  Zaloguj się
                </Link>
              </div>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
