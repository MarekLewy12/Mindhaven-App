import React from "react";
import { Smile } from "lucide-react";
import WellBeingQuiz from "./WellBeingQuiz";

const WellBeingQuizInfo = () => {
  return (
    <section id="feature-info" className="py-5 quiz-variant">
      <div className="container">
        <div className="row align-items-center">
          <div className="col-md-6">
            <Smile size={64} color="#7F00FF" />
            <h2 className="mt-3">Szybki test samopoczucia</h2>
            <p className="lead">
              Zastanawiasz się jak się tak naprawdę czujesz? Wykonaj krótki
              test, w pełni anonimowy, który pomoże Ci zrozumieć swoje emocje i
              określić, czy potrzebujesz wsparcia.
            </p>
            <p>
              Test polega na odpowiedzeniu na 5 pytań, oceniając swoje
              samopoczucie w różnych kategoriach w skali od 1 do 10. Po
              zakończeniu testu otrzymasz swoje wyniki oraz krótkie wskazówki,
              jak poprawić swoje samopoczucie - jeśli jest to wymagane.
            </p>
            <button
              className="btn btn-primary btn-lg mt-3"
              data-bs-toggle="modal"
              data-bs-target="#wellBeingQuiz"
            >
              Test samopoczucia
            </button>
          </div>
          <div className="col-md-6 d-flex justify-content-center">
            <img
              src="care-icon.png"
              alt="Test samopoczucia"
              width={400}
              height={400}
              className="img-fluid"
            />
          </div>
        </div>
      </div>
      <WellBeingQuiz />
    </section>
  );
};

export default WellBeingQuizInfo;
