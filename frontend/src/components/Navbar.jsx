import { React, useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserContext } from "../context/UserContext";

const Navbar = () => {
  const [isDataStored, setIsDataStored] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const navigate = useNavigate();

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header id="header" className="fixed-top">
      <div className="container d-flex align-items-center justify-content-between">
        <h1 className="logo">
          <Link to="/">Positive! by Marek Lewandowski</Link>
        </h1>
        <nav id="navbar" className="navbar mt-2">
          <ul className="mx-auto">
            <>
              <li>
                <Link className="nav-link scrollto" to="/#articles">
                  Pozytywne artykuły
                </Link>
              </li>
              <li>
                <Link className="nav-link scrollto" to="/#generator">
                  Generator artykułów
                </Link>
              </li>
              <li>
                <Link
                  className="nav-link scrollto"
                  to="/#goodbutton"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection("goodbutton");
                  }}
                >
                  Przycisk pozytywności
                </Link>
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
                <Link className="nav-link scrollto ai-support" to="/ai-chat">
                  Wsparcie AI
                </Link>
              </li>
            </>
          </ul>
          <i className="bi bi-list mobile-nav-toggle"></i>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
