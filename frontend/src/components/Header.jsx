import { React, useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { UserContext } from "../context/UserContext";

const Header = () => {
  const { name, setName, mood, setMood } = useContext(UserContext);
  const [isDataStored, setIsDataStored] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  useEffect(() => {
    const storedName = localStorage.getItem("name");
    const storedMood = localStorage.getItem("mood");
    setIsDataStored(!!storedName && !!storedMood);
  }, [name, mood]);

  function handleClearStorage() {
    setIsDeleting(true);
    setTimeout(() => {
      localStorage.removeItem("name");
      localStorage.removeItem("mood");
      setName("");
      setMood(null);
      setIsDataStored(false);
      window.location.reload();
    }, 2000);
  }

  return (
    <header id="header" className="fixed-top">
      <div className="container d-flex align-items-center justify-content-between">
        <h1 className="logo">
          <Link to="/">Positive! by Marek Lewandowski</Link>
        </h1>
        <nav id="navbar" className="navbar mt-2">
          <ul className="mx-auto">
            <li>
              <Link className="nav-link scrollto active" to="/">
                Część główna
              </Link>
            </li>
            {!mood && !name && (
              <li>
                <Link
                  className="getstarted scrollto"
                  to="/#greeting-section"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection("greeting-section");
                  }}
                >
                  Rozpocznij
                </Link>
              </li>
            )}
            {mood && name && (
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
                  <Link className="nav-link scrollto" to="/ai-chat">
                    Wsparcie AI
                  </Link>
                </li>
                <li>
                  <Link className="nav-link scrollto" to="/#about">
                    O stronie
                  </Link>
                </li>
              </>
            )}
          </ul>
          {isDataStored && (
            <button
              className="btn btn-danger me-2"
              onClick={handleClearStorage}
            >
              {isDeleting ? (
                <span
                  className="spinner-border spinner-border-sm"
                  role="status"
                  aria-hidden="true"
                ></span>
              ) : (
                "Wyczyść dane"
              )}
            </button>
          )}

          <i className="bi bi-list mobile-nav-toggle"></i>
        </nav>
      </div>
    </header>
  );
};

export default Header;
