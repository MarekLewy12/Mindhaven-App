import { React, useState, useEffect } from "react";
import { Link } from "react-router-dom";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 30) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
    document.body.style.overflow = !isMenuOpen ? "hidden" : "auto";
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
        <h1 className="logo">
          <Link to="/">Positive! by Marek Lewandowski</Link>
        </h1>

        <div className="mobile-nav-toggle" onClick={() => setIsMenuOpen(true)}>
          <i className="bi bi-list"></i>
        </div>

        {isMenuOpen && (
          <div className="mobile-nav-overlay" onClick={closeMenu}></div>
        )}

        <nav
          id="navbar"
          className={`navbar ${isMenuOpen ? "mobile-nav-active" : ""}`}
        >
          {isMenuOpen && (
            <button className="close-mobile-menu" onClick={closeMenu}>
              <i className="bi bi-x"></i>
            </button>
          )}

          <ul className="menu-items">
            <li>
              <Link className="nav-link" to="/" onClick={closeMenu}>
                Strona główna
              </Link>
            </li>
            {/*<li>*/}
            {/*  <Link className="nav-link" to="/#generator" onClick={closeMenu}>*/}
            {/*    Generator artykułów*/}
            {/*  </Link>*/}
            {/*</li>*/}
            <li>
              <Link
                className="nav-link"
                to="/positive-gallery"
                onClick={closeMenu}
              >
                Pozytywne obrazy
              </Link>
            </li>
            <li>
              <Link
                className="nav-link"
                to="/gratitude-journal"
                onClick={closeMenu}
              >
                Dziennik wdzięczności
              </Link>
            </li>
            <li>
              <Link className="nav-link" to="/#about" onClick={closeMenu}>
                O stronie
              </Link>
            </li>
            <li>
              <Link
                className="nav-link tools-button"
                to="/tools"
                onClick={closeMenu}
              >
                Narzędzia
              </Link>
            </li>
            <li>
              <div className="login-button-container">
                <Link to="/auth" className="nav-link create-account">
                  Logowanie
                </Link>
              </div>
            </li>
            {/*<li>*/}
            {/*  <Link*/}
            {/*    className="nav-link ai-support"*/}
            {/*    to="/ai-chat"*/}
            {/*    onClick={closeMenu}*/}
            {/*  >*/}
            {/*    Wsparcie AI*/}
            {/*  </Link>*/}
            {/*</li>*/}
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
