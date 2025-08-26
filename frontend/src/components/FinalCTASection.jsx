import React from "react";
import { Link } from "react-router-dom";

const FinalCTASection = () => {
  return (
    <section id="final-cta" className="section-final-cta py-5 position-relative overflow-hidden">
      <div className="container">
        <div className="cta-card p-4 p-lg-5 text-center mx-auto" style={{ maxWidth: 880 }}>
          <div className="mb-3">
            <span className="badge bg-light text-dark px-3 py-2 rounded-pill">🚀 Start</span>
          </div>
          <h2 className="display-5 fw-bold mb-3 text-white">
            Teraz jesteś gotów/gotowa dołączyć!
          </h2>
          <p className="lead mb-4 text-white-50">
            Załóż konto w mniej niż minutę - wybierz ścieżkę - zacznij od krótkich ćwiczeń.
            Aplikacja nagradza regularność i pomaga utrzymać motywację każdego dnia.
          </p>
          <div className="d-flex flex-column flex-sm-row gap-3 justify-content-center">
            <Link to="/tools" className="btn btn-light btn-lg rounded-pill px-5 fw-bold">
              <i className="bi bi-person-plus me-2"></i>
              Załóż konto
            </Link>
            <Link to="/login" className="btn btn-outline-light btn-lg rounded-pill px-5">
              <i className="bi bi-box-arrow-in-right me-2"></i>
              Zaloguj się
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinalCTASection;

