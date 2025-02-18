import React from "react";
import { Link } from "react-router-dom";
import WellnessModal from "./WellnessModal";
import WellBeingQuiz from "./WellBeingQuiz";

const IntroSection = () => {
  return (
    <section id="intro" className="py-5">
      <div className="container">
        <div className="row align-items-center">
          <div className="col-md-6">
            <div className="mb-4">
              <h2 className="display-4 fw-bold text-primary">
                Poznaj moją aplikację Positive!
              </h2>
              <p className="lead text-secondary">
                Ta aplikacja to efekt mojej pasji do pozytywnego myślenia i
                rozwoju osobistego. Znajdziesz tu codzienną dawkę inspiracji,
                narzędzia, które pomogą Ci poprawić samopoczucie, oraz artykuły,
                które rozświetlą każdy Twój dzień.
              </p>
              <p className="lead highlighted-text">
                Zdaję sobie sprawę z tego jak istotne jest zdrowie psychiczne,
                dlatego celem mojej aplikacji jest przekazanie Tobie w 100%
                treści pozytywnych i inspirujących.
              </p>
              <p className="text-muted">
                Rozpocznij swoją podróż już teraz, korzystając z dostępnych
                narzędzi lub stwórz swoje konto, aby otrzymywać najnowsze
                aktualizacje i wyjątkowe treści.
              </p>
            </div>
            <div className="d-flex flex-wrap">
              <Link to="/tools" className="btn btn-lg btn-primary me-3 mb-2">
                Przejdź do narzędzi
              </Link>
              <button
                className="btn btn-lg btn-success me-3 mb-2"
                data-bs-toggle="modal"
                data-bs-target="#wellnessModal"
              >
                Wsparcie dla Twojego samopoczucia
              </button>
              <button
                className="btn btn-lg btn-info me-3 mb-2"
                data-bs-toggle="modal"
                data-bs-target="#wellBeingQuiz"
              >
                Test samopoczucia
              </button>
            </div>
          </div>
          <div className="col-md-6 d-flex justify-content-center">
            <img
              src="heart-icon.png"
              alt="Inspirujący obraz"
              width={400}
              height={400}
              className="img-fluid"
            />
          </div>
        </div>
      </div>
      <WellnessModal />
      <WellBeingQuiz />
    </section>
  );
};

export default IntroSection;
