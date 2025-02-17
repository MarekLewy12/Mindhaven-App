import React from "react";

const AdditionalInfo = () => {
  return (
    <section id="features" className="py-5">
      <div className="container">
        <h3 className="text-center text-primary fw-bold mb-4">
          Dlaczego warto korzystać z mojej aplikacji?
        </h3>
        <div className="row">
          {/* Funkcja 1 */}
          <div className="col-md-4 mb-4">
            <div className="card h-100 shadow-sm">
              <div className="card-body">
                <h5 className="card-title">Codzienne Inspiracje</h5>
                <p className="card-text">
                  Każdego dnia otrzymasz dawkę pozytywnych treści, która pomoże
                  Ci rozpocząć dzień z uśmiechem.
                </p>
              </div>
            </div>
          </div>
          {/* Funkcja 2 */}
          <div className="col-md-4 mb-4">
            <div className="card h-100 shadow-sm">
              <div className="card-body">
                <h5 className="card-title">Narzędzia Rozwoju</h5>
                <p className="card-text">
                  Interaktywne narzędzia pozwolą Ci monitorować i poprawiać
                  swoje samopoczucie oraz rozwijać pozytywne nawyki.
                </p>
              </div>
            </div>
          </div>
          {/* Funkcja 3 */}
          <div className="col-md-4 mb-4">
            <div className="card h-100 shadow-sm">
              <div className="card-body">
                <h5 className="card-title">Osobiste Podejście</h5>
                <p className="card-text">
                  To mój osobisty projekt – stworzony z pasji, aby pomóc Tobie w
                  codziennej walce z negatywizmem.
                </p>
              </div>
            </div>
          </div>
        </div>
        {/* Dodatkowe CTA */}
        <div className="text-center mt-4">
          <a href="#more" className="btn btn-lg btn-outline-primary me-3">
            Dowiedz się więcej
          </a>
          <a href="/registration" className="btn btn-lg btn-primary">
            Dołącz już dziś
          </a>
        </div>
      </div>
    </section>
  );
};

export default AdditionalInfo;
