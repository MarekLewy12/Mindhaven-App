import React from "react";
import { Link } from "react-router-dom";
import GamificationModal from "./GamificationModal";

const AdditionalInfo = () => {
  const features = [
    {
      icon: "🧠",
      title: "Ćwiczenia Odporności",
      description:
        "Regularne wykonywanie ćwiczeń wzmacniających odporność psychiczną. System nagród motywuje do codziennej praktyki.",
      points: "+20 XP",
      color: "primary",
    },
    {
      icon: "📈",
      title: "Monitorowanie Postępów",
      description:
        "Śledź swoje wyniki i rozwój odporności psychicznej. Grywalizacja pomaga utrzymać regularność ćwiczeń.",
      points: "+30 XP",
      color: "success",
    },
    {
      icon: "🎯",
      title: "Cele i Osiągnięcia",
      description:
        "System poziomów i odznak motywuje do systematycznego rozwoju umiejętności radzenia sobie ze stresem.",
      points: "+25 XP",
      color: "warning",
    },
  ];

  return (
    <section
      id="features"
      className="py-4 position-relative overflow-hidden section-features"
    >
      <div className="container">
        <div className="text-center mb-5">
          <div className="badge bg-primary-soft text-primary mb-3 px-3 py-2 rounded-pill">
            🎮 Grywalizacja
          </div>
          <h2 className="display-4 fw-bold mb-4 text-gradient">
            Grywalizacja, która napędza{" "}
            <span className="text-primary">Twój rozwój</span>
          </h2>
          <p
            className="lead text-muted fs-5 mx-auto"
            style={{ maxWidth: "700px" }}
          >
            W MindHaven grywalizacja to nie tylko punkty i odznaki. To
            inteligentny system, który motywuje Cię do głębszej pracy z
            narzędziami AI i nagradza za każdy krok w stronę lepszego
            samopoczucia.
          </p>
        </div>

        <div className="row g-4 mb-5">
          {features.map((feature, index) => (
            <div key={index} className="col-lg-4 col-md-6">
              <div className="card info-card h-100 position-relative overflow-hidden">
                <div
                  className={`card-header bg-${feature.color} text-white text-center py-4 position-relative`}
                >
                  <div className="feature-icon display-4 mb-2">
                    {feature.icon}
                  </div>
                  <h5 className="fw-bold mb-0">{feature.title}</h5>
                  <div className="position-absolute top-0 end-0 m-2">
                    <span className="badge bg-light text-dark rounded-pill px-3 py-2 fw-bold">
                      {feature.points}
                    </span>
                  </div>
                </div>
                <div className="card-body p-4">
                  <p className="text-muted mb-4">{feature.description}</p>
                  <div className="progress mb-3" style={{ height: "8px" }}>
                    <div
                      className={`progress-bar bg-${feature.color}`}
                      style={{ width: `${(index + 1) * 30}%` }}
                    ></div>
                  </div>
                  <small className="text-muted">
                    <i className="bi bi-trophy-fill text-warning me-1"></i>
                    Poziom {index + 1} osiągnięty
                  </small>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <div
            className="achievement-box p-4 rounded-4 mb-4 mx-auto"
            style={{
              maxWidth: "500px",
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            }}
          >
            <div className="text-white">
              <h4 className="fw-bold mb-2">
                💚 Twój wkład w zdrowie psychiczne
              </h4>
              <p className="mb-3 opacity-75">
                Każdy Twój krok jest ważny. Razem odkrywamy najlepsze sposoby na
                budowanie trwałej odporności psychicznej.
              </p>
              <div className="d-flex justify-content-center align-items-center gap-3">
                <span className="badge bg-light text-dark px-3 py-2 rounded-pill">
                  <i className="bi bi-graph-up me-1"></i>
                  Naukowe
                </span>
                <span className="badge bg-light text-dark px-3 py-2 rounded-pill">
                  <i className="bi bi-shield-check me-1"></i>
                  Anonimowe
                </span>
              </div>
            </div>
          </div>

          <div className="d-flex flex-column flex-sm-row gap-3 justify-content-center align-items-center">
            {/* <Link
              to="/tools"
              className="btn btn-primary btn-lg px-5"
            >
              <i className="bi bi-person-plus me-2"></i>
              Utwórz konto
            </Link> */}
            <button
              type="button"
              className="btn btn-primary btn-lg px-5"
              data-bs-toggle="modal"
              data-bs-target="#gamificationModal"
            >
              <i className="bi bi-trophy me-2"></i>
              Czym jest grywalizacja?
            </button>
          </div>
        </div>
      </div>

      <div
        className="position-absolute top-0 start-0 w-100 h-100 opacity-10"
        style={{ pointerEvents: "none" }}
      >
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
        </div>
      </div>
      <GamificationModal />
    </section>
  );
};

export default AdditionalInfo;
