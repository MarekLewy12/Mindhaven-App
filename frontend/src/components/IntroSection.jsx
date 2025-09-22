import React from "react";
import { Link } from "react-router-dom";
import WellnessModal from "./WellnessModal";

const IntroSection = () => {
  return (
    <section
      id="intro"
      className="py-5 intro-bg position-relative overflow-hidden section-intro"
    >
      <div className="container position-relative">
        <div className="row align-items-center">
          <div className="col-lg-6 order-2 order-lg-1">
            <div className="intro-content">
              <div className="badge bg-primary-soft text-primary mb-3 px-3 py-2 rounded-pill">
                ✨ Twoje centrum dobrostanu
              </div>

              <h1 className="display-3 fw-bold mb-4 text-gradient">
                Twoje AI, Twoje tempo,{" "}
                <span className="text-primary">Twoje odkrycia</span>
              </h1>

              <p className="lead fs-4 mb-4 text-dark-75">
                MindHaven to coś więcej niż aplikacja. To Twój osobisty partner w
                rozwoju, który szanuje Twoją prywatność i dostosowuje się do
                Twoich potrzeb. Został stworzony, by wspierać Cię w sposób, który
                jest dla Ciebie najbardziej pomocny.
              </p>

              <div className="highlight-box p-4 mb-4 rounded-3">
                <p className="mb-0 fw-medium text-dark">
                  Moja filozofia jest prosta: AI ma Cię wspierać, a nie oceniać.
                  Zadaje pytania, pomaga znaleźć perspektywę i zapamiętuje Twoje
                  sukcesy, ale to Ty zawsze jesteś w centrum.
                </p>
              </div>

              <p className="text-muted mb-5 fs-5">
                🚀 Stwórz swoje konto aby rozpocząć swoję przygodę już dziś!
              </p>

              <div className="d-flex flex-column flex-sm-row gap-3 align-items-center intro-cta-row">
                <Link
                  to="/tools"
                  className="btn btn-primary btn-lg rounded-pill shadow-sm hover-lift"
                >
                  <i className="bi bi-tools me-2"></i>
                  Załóż swoje konto
                </Link>
                <button
                  className="btn btn-outline-success btn-lg rounded-pill shadow-sm hover-lift"
                  data-bs-toggle="modal"
                  data-bs-target="#wellnessModal"
                >
                  <i className="bi bi-heart me-2"></i>
                  Wsparcie dla Twojego samopoczucia
                </button>
              </div>
            </div>
          </div>

          <div className="col-lg-6 order-1 order-lg-2 text-center mb-5 mb-lg-0">
            <img
              src="heart-icon.png"
              alt="Inspirujący obraz"
              className="img-fluid intro-image animate-float"
              style={{ maxWidth: "400px", width: "100%" }}
            />
          </div>
        </div>
      </div>
      <WellnessModal />
    </section>
  );
};

export default IntroSection;
