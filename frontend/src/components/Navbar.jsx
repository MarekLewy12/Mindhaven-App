import React from "react";
import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <header id="header" className="fixed-top">
      <div className="container d-flex align-items-center justify-content-between">
        <h1 className="logo">
          <Link to="/">Positive! by Marek Lewandowski</Link>
        </h1>
        <nav id="navbar" className="navbar mt-2 position-relative">
          <ul className="mx-auto">
            <>
              <li>
                <Link className="nav-link scrollto" to="/">
                  Strona główna
                </Link>
              </li>
              <li>
                <Link className="nav-link scrollto" to="/#generator">
                  Generator artykułów
                </Link>
              </li>
              <li>
                <Link className="nav-link scrollto">Przycisk pozytywności</Link>
              </li>
              <li>
                <Link className="nav-link scrollto" to="/ai-chat">
                  Dziennik wdzięczności
                </Link>
              </li>
              <li>
                <Link className="nav-link scrollto" to="/#about">
                  O stronie
                </Link>
              </li>
              <li>
                <Link className="nav-link scrollto tools-button" to="/tools">
                  Narzędzia
                </Link>
              </li>
              <li>
                <Link className="nav-link scrollto ai-support" to="/ai-chat">
                  Wsparcie AI
                </Link>
              </li>
            </>
          </ul>
          <ul className="login-button-container">
            <li>
              <Link className="nav-link scrollto create-account" to="/auth">
                Logowanie
              </Link>
            </li>
          </ul>
          <i className="bi bi-list mobile-nav-toggle"></i>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
