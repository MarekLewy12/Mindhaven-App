import React from "react";
import { Link } from "react-router-dom";

const ResilienceTools = () => {
  const tools = [
    {
      icon: "📝",
      title: "Dziennik Wdzięczności",
      description: "Codzienne zapisywanie momentów za które jesteś wdzięczny. Wzmacnia pozytywne myślenie i odporność na stres.",
      features: ["Codzienne wpisy", "Analiza nastrojów", "Streaks i osiągnięcia"],
      xp: "+15 XP",
      color: "primary",
      available: true
    },
    {
      icon: "🧘‍♀️",
      title: "Test Dobrostanu",
      description: "Regularna ocena swojego samopoczucia psychicznego. Pomaga monitorować postępy w budowaniu odporności.",
      features: ["Cotygodniowe testy", "Wykresy postępów", "Rekomendacje"],
      xp: "+25 XP", 
      color: "success",
      available: true
    },
    {
      icon: "🤖",
      title: "Asystent AI",
      description: "Inteligentny chatbot wspierający w trudnych chwilach. Dostarcza spersonalizowane porady i ćwiczenia.",
      features: ["24/7 dostępność", "Personalizacja", "Techniki CBT"],
      xp: "+20 XP",
      color: "info",
      available: true
    },
    {
      icon: "📊",
      title: "Analiza Postępów",
      description: "Szczegółowe raporty Twojego rozwoju odporności psychicznej. Wizualizacja danych z wszystkich narzędzi.",
      features: ["Wykresy trendów", "Statystyki", "Eksport danych"],
      xp: "+30 XP",
      color: "warning",
      available: false
    },
    {
      icon: "🎯",
      title: "Wyzwania Odporności",
      description: "Krótkie, codzienne wyzwania pomagające budować mentalne nawyki i odporność na przeciwności.",
      features: ["Codzienne zadania", "Różne kategorie", "System nagród"],
      xp: "+35 XP",
      color: "danger",
      available: false
    },
    {
      icon: "👥",
      title: "Społeczność",
      description: "Przestrzeń do dzielenia się doświadczeniami z innymi uczestnikami badania. Wzajemne wsparcie i motywacja.",
      features: ["Grupy wsparcia", "Fora dyskusyjne", "Anonimowość"],
      xp: "+40 XP",
      color: "dark",
      available: false
    }
  ];

  const availableTools = tools.filter(tool => tool.available);
  const upcomingTools = tools.filter(tool => !tool.available);

  return (
    <section id="resilience-tools" className="py-5 bg-light">
      <div className="container">
        <div className="text-center mb-5">
          <div className="badge bg-success-soft text-success mb-3 px-3 py-2 rounded-pill">
            🛠️ Narzędzia Badawcze
          </div>
          <h2 className="display-4 fw-bold mb-4">
            Narzędzia <span className="text-success">Odporności Psychicznej</span>
          </h2>
          <p className="lead text-muted fs-5 mx-auto" style={{maxWidth: "800px"}}>
            Każde narzędzie zostało zaprojektowane w oparciu o badania naukowe w dziedzinie psychologii pozytywnej 
            i terapii poznawczo-behawioralnej. Grywalizacja zwiększa motywację do regularnego korzystania.
          </p>
        </div>

        {/* Dostępne narzędzia */}
        <div className="mb-5">
          <h3 className="text-center mb-4 text-success">
            <i className="bi bi-check-circle-fill me-2"></i>
            Już dostępne w aplikacji
          </h3>
          <div className="row g-4">
            {availableTools.map((tool, index) => (
              <div key={index} className="col-lg-4 col-md-6">
                <div className="card h-100 border-0 shadow hover-lift position-relative">
                  <div className="position-absolute top-0 end-0 m-3">
                    <span className={`badge bg-${tool.color} text-white rounded-pill px-3 py-2 fw-bold`}>
                      {tool.xp}
                    </span>
                  </div>
                  
                  <div className="card-body p-4">
                    <div className="text-center mb-3">
                      <div className="tool-icon display-3 mb-2">{tool.icon}</div>
                      <h5 className="fw-bold mb-2">{tool.title}</h5>
                    </div>
                    
                    <p className="text-muted mb-3">{tool.description}</p>
                    
                    <div className="features-list mb-3">
                      {tool.features.map((feature, fIndex) => (
                        <div key={fIndex} className="d-flex align-items-center mb-1">
                          <i className={`bi bi-check text-${tool.color} me-2`}></i>
                          <small className="text-muted">{feature}</small>
                        </div>
                      ))}
                    </div>
                    
                    <div className="text-center mt-auto">
                      <Link 
                        to="/tools"
                        className={`btn btn-${tool.color} btn-sm rounded-pill px-4`}
                      >
                        Wypróbuj teraz
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Nadchodzące narzędzia */}
        <div className="mb-5">
          <h3 className="text-center mb-4 text-warning">
            <i className="bi bi-clock-fill me-2"></i>
            Planowane rozszerzenia
          </h3>
          <div className="row g-4">
            {upcomingTools.map((tool, index) => (
              <div key={index} className="col-lg-4 col-md-6">
                <div className="card h-100 border-0 shadow-sm position-relative opacity-75">
                  <div className="position-absolute top-0 end-0 m-3">
                    <span className="badge bg-secondary text-white rounded-pill px-3 py-2 fw-bold">
                      {tool.xp}
                    </span>
                  </div>
                  <div className="position-absolute top-0 start-0 m-3">
                    <span className="badge bg-warning text-dark rounded-pill px-2 py-1">
                      <small>Wkrótce</small>
                    </span>
                  </div>
                  
                  <div className="card-body p-4">
                    <div className="text-center mb-3">
                      <div className="tool-icon display-3 mb-2 opacity-50">{tool.icon}</div>
                      <h5 className="fw-bold mb-2 text-muted">{tool.title}</h5>
                    </div>
                    
                    <p className="text-muted mb-3">{tool.description}</p>
                    
                    <div className="features-list mb-3">
                      {tool.features.map((feature, fIndex) => (
                        <div key={fIndex} className="d-flex align-items-center mb-1">
                          <i className="bi bi-clock text-warning me-2"></i>
                          <small className="text-muted">{feature}</small>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <div className="research-highlight p-5 rounded-4 mb-4 mx-auto" style={{
            maxWidth: "600px", 
            background: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
          }}>
            <div className="text-white">
              <h3 className="fw-bold mb-3">🔬 Weź udział w przełomowym badaniu!</h3>
              <p className="mb-4 opacity-90">
                Twój udział pomoże zrozumieć, jak grywalizacja wpływa na motywację 
                do regularnego korzystania z narzędzi wspomagających zdrowie psychiczne.
              </p>
              <div className="d-flex flex-column flex-sm-row gap-3 justify-content-center">
                <Link
                  to="/tools"
                  className="btn btn-light btn-lg rounded-pill shadow px-5"
                >
                  <i className="bi bi-play-circle me-2"></i>
                  Rozpocznij badanie
                </Link>
                <button className="btn btn-outline-light btn-lg rounded-pill px-5">
                  <i className="bi bi-info-circle me-2"></i>
                  Więcej o badaniu
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ResilienceTools;