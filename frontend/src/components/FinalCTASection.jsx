import React from "react";
import { Link } from "react-router-dom";

const FinalCTASection = () => {
  return (
    <section
      id="final-cta"
      className="section-final-cta py-4 position-relative overflow-hidden"
    >
      <div className="container">
        <div className="row align-items-center g-4 g-lg-5">
          <div className="col-lg-7">
            <div className="mb-2">
              <span className="badge bg-light text-dark px-3 py-2 rounded-pill">
                ✨ Ostatni krok
              </span>
            </div>
            <h2 className="display-5 fw-bold mb-3 text-white">
              Rozpocznij podróż z AI, które Cię wspiera
            </h2>
            <p className="lead text-white-50 mb-3">
              Załóż darmowe konto, wybierz swoją ścieżkę i odkryj, jak
              spersonalizowane narzędzia AI i motywująca grywalizacja mogą
              zmienić Twoje codzienne nawyki.
            </p>
            <ul className="list-unstyled text-white-75 mb-4">
              <li className="mb-1">
                <i className="bi bi-check2-circle me-2"></i>Krótko i skutecznie
                - wystarczy kilka minut dziennie
              </li>
              <li className="mb-1">
                <i className="bi bi-check2-circle me-2"></i>Nagrody za
                regularność i widoczny postęp
              </li>
              <li className="mb-1">
                <i className="bi bi-check2-circle me-2"></i>Wybór ścieżki
                dopasowanej do Ciebie
              </li>
            </ul>
            <div className="d-flex flex-column flex-sm-row gap-3">
              <Link
                to="/register"
                className="btn btn-primary btn-lg px-5 fw-bold"
              >
                <i className="bi bi-person-plus me-2"></i>
                Załóż konto i zacznij podróż
              </Link>
              <Link to="/login" className="btn btn-secondary btn-lg px-5">
                <i className="bi bi-box-arrow-in-right me-2"></i>
                Zaloguj się
              </Link>
            </div>
          </div>
          <div className="col-lg-5 text-center">
            <img
              src="/mindhaven_no_text.png"
              alt="MindHaven logo"
              className="img-fluid"
              style={{ maxWidth: 240 }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinalCTASection;
