import React from "react";
import { Link } from "react-router-dom";

const PathSelection = () => {
  const paths = [
    {
      id: "gratitude",
      icon: "🌿",
      title: "Oaza spokoju",
      subtitle: "Naucz się radzić sobie ze stresem, odnajdź wewnętrzną równowagę i spokój",
      description:
        "Chcesz lepiej rozumieć swój stres i nauczyć się skutecznych metod relaksacji? Ta ścieżka da Ci praktyczne narzędzia do budowania wewnętrznej równowagi każdego dnia.",
      features: [
        "Większą świadomość swoich reakcji na stres",
        "Skuteczniejsze strategie radzenia sobie z napięciem",
        "Umiejętność szybkiego uspokajania się w trudnych chwilach",
        "Głębszy wgląd w to, co przywraca Ci wewnętrzną równowagę."
      ],
      featuresHeader: "Co osiągniesz:",
      idealFor: "chcesz poczuć więcej spokoju i kontroli",
      showStats: false,
      xpPerDay: "+15 XP",
      color: "success",
      bgGradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    },
    {
      id: "mindfulness", 
      icon: "🕺",
      title: "Pewny krok",
      subtitle: "Wzmacniaj wiarę w siebie, doceniaj swoje sukcesy, rozwijaj poczucie własnej skuteczności",
      description: "Gotów, by uwierzyć w siebie i swoją siłę? Ta ścieżka pomoże Ci dostrzegać swoje sukcesy, identyfikować mocne strony i budować solidny fundament trwałej pewności siebie.",
      features: [
        "Silniejsze poczucie własnej skuteczności i wiary w siebie!",
        "Umiejętność doceniania swoich codziennych osiągnięć",
        "Poznasz swoje talenty i mocne strony",
        "Będziesz rozmawiać ze sobą jak przyjaciel"
      ],
      featuresHeader: "Co osiągniesz:",
      idealFor: "chcesz wzmocnić wiarę w siebie",
      showStats: false,
      xpPerDay: "+25 XP",
 
      color: "primary",
      bgGradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
    },
    {
      id: "mood-quizzes",
      icon: "☀️", 
      title: "Sztuka optymizmu",
      subtitle: "Naucz się dostrzegać jasne strony, zmień perspektywę, buduj nadzieję",
      description:
        "Chcesz nauczyć swój umysł dostrzegania jasnych stron i możliwości? Ta ścieżka to trening zmiany perspektywy, który pomoże Ci budować nadzieję i pozytywne nastawienie.",
      features: [
        "Zwiększoną zdolność do dostrzegania pozytywów",
        "Umiejętność zmiany perspektywy na optymistyczną",
        "Większe poczucie nadziei i bardziej optymistyczne spojrzenie na przyszłość",
        "Większą odporność na negatywne myśli i bodźce"
      ],
      featuresHeader: "Co osiągniesz:",
      idealFor: "chcesz myśleć bardziej pozytywnie",
      xpPerDay: "+20 XP", 
      color: "warning",
      showStats: false,
      bgGradient: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
    }
  ];

  return (
    <section
      id="path-selection"
      className="py-5 position-relative overflow-hidden section-paths"
    >
      <div className="container">
        <div className="text-center mb-5">
          <div className="badge bg-primary-soft text-primary mb-3 px-3 py-2 rounded-pill">
            🎯 Personalizacja
          </div>
          <h2 className="display-4 fw-bold mb-4">
            Wybierz swoją <span className="text-info">ścieżkę rozwoju</span>
          </h2>
          <p className="lead text-muted fs-5 mx-auto mb-3" style={{maxWidth: "600px"}}>
            Każda ścieżka to inna droga – wybierz tę, która Cię przyciąga.
          </p>
          <p className="text-muted mx-auto" style={{maxWidth: "800px"}}>
            Po utworzeniu konta wybierzesz jedną z trzech ścieżek tematycznych. 
            Każda oferuje inne podejście do wzmacniania odporności psychicznej.
          </p>
        </div>

        <div className="row g-4 mb-5">
          {paths.map((path, index) => (
            <div key={path.id} className="col-lg-4 col-md-6">
              <div className={`card path-card h-100 border-0 position-relative overflow-hidden`}>
                {/* Header with gradient */}
                <div 
                  className="card-header text-white text-center py-4 position-relative"
                  style={{background: path.bgGradient}}
                >
                  <div className="path-icon display-3 mb-2">{path.icon}</div>
                  <h4 className={`fw-bold ${index === 0 ? 'fw-bolder' : ''} mb-1`}>
                    {path.title}
                  </h4>
                  <p className="mb-0 opacity-90">{path.subtitle}</p>
                  
                </div>

                {/* Body */}
                <div className="card-body p-4 d-flex flex-column">
                  <div className="flex-grow-1">
                    <p className="text-muted mb-4">{path.description}</p>
                    
                    {/* Features list */}
                    <div className="features-list mb-4">
                      <h6 className="fw-bold mb-3 text-dark">{path.featuresHeader ?? "Co będziesz robić:"}</h6>
                      {path.features.map((feature, fIndex) => (
                        <div key={fIndex} className="d-flex align-items-start mb-2">
                          <i className={`bi bi-check-circle-fill text-${path.color} me-2 mt-1`}></i>
                          <small className="text-muted">{feature}</small>
                        </div>
                      ))}
                    </div>

                    {path.showStats && (
                      <div className="row text-center mb-4">
                        <div className="col-4">
                          <div className="stat-item">
                            <div className={`fw-bold text-${path.color} fs-6`}>{path.xpPerDay}</div>
                            <small className="text-muted">dziennie</small>
                          </div>
                        </div>
                        <div className="col-4">
                          <div className="stat-item">
                            <div className={`fw-bold text-${path.color} fs-6`}>{path.duration}</div>
                            <small className="text-muted">praktyki</small>
                          </div>
                        </div>
                        <div className="col-4">
                          <div className="stat-item">
                            <div className={`fw-bold text-${path.color} fs-6`}>
                              <i className="bi bi-graph-up"></i>
                            </div>
                            <small className="text-muted">analiza</small>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {path.idealFor && (
                    <div className="ideal-for text-center mt-2">
                      <strong className="d-block mb-1">Idealna dla Ciebie, jeśli:</strong>
                      <span
                        className="d-inline-block text-decoration-underline"
                        style={{ color: "#2563eb", fontWeight: 600 }}
                      >
                        {path.idealFor}
                      </span>
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="card-footer bg-transparent border-0 p-4 pt-0">
                  <button 
                    className={`btn btn-${path.color} w-100 rounded-pill fw-bold`}
                    disabled
                  >
                    <i className="bi bi-lock me-2"></i>
                    Dostępne po rejestracji
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Benefits section */}
        <div className="benefits-container p-4 p-lg-5 mb-5">
          <div className="row align-items-center g-4 g-lg-5">
            <div className="col-lg-6">
            <h3 className="fw-bold mb-4">💚 Dlaczego warto wybrać swój kierunek?</h3>
            <div className="benefits-list">
              <div className="benefit-item d-flex mb-3">
                <div className="benefit-icon me-3">
                  <i className="bi bi-person-check-fill text-primary fs-4"></i>
                </div>
                <div>
                  <h6 className="fw-bold mb-1">Spersonalizowane doświadczenie</h6>
                  <small className="text-muted">
                    Każda ścieżka ma unikalne mechanizmy motywacyjne dopasowane do różnych osobowości
                  </small>
                </div>
              </div>
              <div className="benefit-item d-flex mb-3">
                <div className="benefit-icon me-3">
                  <i className="bi bi-graph-up text-success fs-4"></i>
                </div>
                <div>
                  <h6 className="fw-bold mb-1">Lepsze rezultaty</h6>
                  <small className="text-muted">
                    Skupienie na wybranej metodzie pozwala na głębszy rozwój i trwałe zmiany
                  </small>
                </div>
              </div>
              <div className="benefit-item d-flex mb-3">
                <div className="benefit-icon me-3">
                  <i className="bi bi-shield-check text-warning fs-4"></i>
                </div>
                <div>
                  <h6 className="fw-bold mb-1">Trwałe nawyki</h6>
                  <small className="text-muted">
                    Grywalizacja sprawia, że dbanie o zdrowie psychiczne staje się przyjemne i naturalne
                  </small>
                </div>
              </div>
            </div>
            </div>
            <div className="col-lg-6 text-center">
              <div className="motivation-visual p-4 rounded-4 animate-float" style={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              boxShadow: "0 20px 40px rgba(102, 126, 234, 0.3)"
            }}>
              <div className="text-white">
                <h4 className="fw-bold mb-3">💚 Każdy Twój krok jest ważny</h4>
                <p className="mb-4 opacity-90">
                  Zacznij budować odporność psychiczną już dziś. 
                  Każdy mały krok przybliża Cię do lepszego samopoczucia 
                  i większej pewności siebie.
                </p>
                <div className="row text-center">
                  <div className="col-4">
                    <div className="fw-bold fs-4">3</div>
                    <small>ścieżki</small>
                  </div>
                  <div className="col-4">
                    <div className="fw-bold fs-4">100%</div>
                    <small>anonimowo</small>
                  </div>
                  <div className="col-4">
                    <div className="fw-bold fs-4">💚</div>
                    <small>wspólnie</small>
                  </div>
                </div>
              </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
    </section>
  );
};

export default PathSelection;
