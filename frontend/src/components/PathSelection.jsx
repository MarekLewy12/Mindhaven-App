import React from "react";
import { Link } from "react-router-dom";

const PathSelection = () => {
  const paths = [
    {
      id: "gratitude",
      icon: "💚",
      title: "Wdzięczność na co dzień",
      subtitle: "Zapisuj pozytywne chwile i buduj odporność przez refleksję",
      description: "Jeśli szukasz więcej radości w małych rzeczach – to miejsce dla Ciebie. Odkrywaj momenty, za które możesz być wdzięczny właśnie teraz.",
      features: [
        "Prosty dziennik pozytywnych chwil",
        "System przypomnień i osiągnięć (streaks)", 
        "Odznaki za regularną praktykę",
        "Galeria Twoich najcenniejszych wspomnień"
      ],
      xpPerDay: "+15 XP",
      color: "success",
      bgGradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    },
    {
      id: "mindfulness", 
      icon: "🧘‍♀️",
      title: "Uważność i spokój",
      subtitle: "Obserwuj swoje samopoczucie i znajdź wewnętrzny balans",
      description: "Chcesz lepiej zrozumieć swoje samopoczucie i znaleźć spokój? Ta ścieżka oferuje narzędzia do obserwacji emocji i nastrojów.",
      features: [
        "Szybkie testy samopoczucia",
        "Interaktywne wykresy Twojego dobrostanu",
        "System punktów i osiągnięć (XP)",
        "Personalizowane wskazkówki dla równowagi"
      ],
      xpPerDay: "+25 XP",
 
      color: "primary",
      bgGradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
    },
    {
      id: "mood-quizzes",
      icon: "📊", 
      title: "Poznaj siebie głębiej",
      subtitle: "Odkrywaj swoje emocje poprzez interaktywne quizy",
      description: "Fascynuje Cię poznawanie siebie? Różnorodne quizy i narzędzia refleksji pomogą Ci lepiej zrozumieć swoje emocje.",
      features: [
        "Biblioteka quizów o emocjach i osobowości",
        "Wizualizacje Twoich emocjonalnych wzorców",
        "Spersonalizowane wskazkówki i sugestie",
        "Narzędzia do głębokiej autorefleksji"
      ],
      xpPerDay: "+20 XP", 
      color: "warning",
      bgGradient: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
    }
  ];

  return (
    <section id="path-selection" className="py-5 position-relative overflow-hidden" style={{background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)"}}>
      <div className="container">
        <div className="text-center mb-5">
          <div className="badge bg-info-soft text-info mb-3 px-3 py-2 rounded-pill">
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
              <div className={`card h-100 border-0 shadow-lg hover-lift position-relative overflow-hidden animate-card-${index + 1}`} style={{animationDelay: `${index * 0.2}s`}}>
                {/* Header with gradient */}
                <div 
                  className="card-header text-white text-center py-4 position-relative"
                  style={{background: path.bgGradient}}
                >
                  <div className="path-icon display-3 mb-2">{path.icon}</div>
                  <h4 className="fw-bold mb-1">{path.title}</h4>
                  <p className="mb-0 opacity-90">{path.subtitle}</p>
                  
                </div>

                {/* Body */}
                <div className="card-body p-4">
                  <p className="text-muted mb-4">{path.description}</p>
                  
                  {/* Features list */}
                  <div className="features-list mb-4">
                    <h6 className="fw-bold mb-3 text-dark">Co będziesz robić:</h6>
                    {path.features.map((feature, fIndex) => (
                      <div key={fIndex} className="d-flex align-items-start mb-2">
                        <i className={`bi bi-check-circle-fill text-${path.color} me-2 mt-1`}></i>
                        <small className="text-muted">{feature}</small>
                      </div>
                    ))}
                  </div>

                  {/* Stats */}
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
        <div className="row align-items-center mb-5">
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

        {/* CTA */}
        <div className="text-center">
          <div className="cta-section p-5 rounded-4 mx-auto" style={{
            maxWidth: "600px",
            background: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
          }}>
            <div className="text-white">
              <h3 className="fw-bold mb-3">🚀 Gotowy na zmianę?</h3>
              <p className="mb-4 opacity-90">
                Stwórz konto, wybierz ścieżkę która Ci odpowiada 
                i zacznij budować swoją odporność psychiczną!
              </p>
              <Link
                to="/auth"
                className="btn btn-light btn-lg rounded-pill shadow px-5 fw-bold"
              >
                <i className="bi bi-person-plus me-2"></i>
                Utwórz konto
              </Link>
            </div>
          </div>
        </div>
      </div>
      
      {/* Animated Background Elements */}
      <div className="position-absolute top-0 start-0 w-100 h-100 overflow-hidden" style={{pointerEvents: "none", zIndex: 0}}>
        <div className="floating-elements">
          <div className="float-element float-1" style={{
            position: "absolute",
            top: "10%",
            left: "10%",
            width: "60px",
            height: "60px",
            background: "linear-gradient(45deg, #667eea, #764ba2)",
            borderRadius: "50%",
            opacity: 0.1,
            animation: "float 6s ease-in-out infinite"
          }}></div>
          <div className="float-element float-2" style={{
            position: "absolute",
            top: "60%",
            right: "15%",
            width: "40px", 
            height: "40px",
            background: "linear-gradient(45deg, #4facfe, #00f2fe)",
            borderRadius: "50%",
            opacity: 0.1,
            animation: "float 8s ease-in-out infinite reverse"
          }}></div>
          <div className="float-element float-3" style={{
            position: "absolute",
            bottom: "20%",
            left: "20%",
            width: "50px",
            height: "50px", 
            background: "linear-gradient(45deg, #fa709a, #fee140)",
            borderRadius: "50%",
            opacity: 0.1,
            animation: "float 7s ease-in-out infinite"
          }}></div>
        </div>
      </div>

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        
        @keyframes animate-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-card-1 {
          animation: fadeInUp 0.8s ease-out forwards;
          opacity: 0;
        }
        
        .animate-card-2 {
          animation: fadeInUp 0.8s ease-out forwards;
          opacity: 0;
        }
        
        .animate-card-3 {
          animation: fadeInUp 0.8s ease-out forwards;
          opacity: 0;
        }
        
        .animate-float {
          animation: animate-float 3s ease-in-out infinite;
        }
        
        .hover-lift:hover {
          transform: translateY(-8px) !important;
          box-shadow: 0 25px 50px rgba(0,0,0,0.15) !important;
        }
      `}</style>
    </section>
  );
};

export default PathSelection;