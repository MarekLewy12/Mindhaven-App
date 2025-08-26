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
                Witaj w <span className="text-primary">Positive!</span>
              </h1>

              <p className="lead fs-4 mb-4 text-dark-75">
                Ta aplikacja powstała z pasji i troski o dobrostan psychiczny.
                <strong className="text-primary">
                  {" "}
                  Dla Ciebie, na Twoich zasadach.
                </strong>
              </p>

              <div className="highlight-box p-4 mb-4 rounded-3">
                <p className="mb-0 fw-medium text-dark">
                  💚 Zdaję sobie sprawę z tego jak istotne jest zdrowie
                  psychiczne. <br /> <br /> Dlatego otrzymujesz w 100%
                  <span className="text-primary fw-bold">
                    {" "}
                    treści pozytywne i inspirujące.
                  </span>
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
