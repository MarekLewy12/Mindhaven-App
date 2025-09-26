import React from "react";

const StepsSection = () => {
  const steps = [
    {
      icon: "bi-person-plus",
      title: "Krok 1: Utwórz darmowe konto",
      text:
        "Rejestracja trwa mniej niż 1 minutę - bez karty, bez zobowiązań. Aplikacja tworzy bezpieczny profil - tylko niezbędne dane.",
      color: "primary",
    },
    {
      icon: "bi-signpost-2",
      title: "Krok 2: Wybierz ścieżkę i narzędzia AI",
      text:
        "Zdecyduj, nad czym chcesz pracować – spokojem, pewnością siebie czy optymizmem. Otrzymasz dedykowany zestaw narzędzi AI, które pomogą Ci osiągnąć cel.",
      color: "success",
    },
    {
      icon: "bi-calendar-check",
      title: "Krok 3: Pracuj z AI i buduj Pamięć",
      text:
        "Korzystaj z interaktywnych dzienników i kreatorów AI. Każda sesja tworzy Fragmenty Pamięci, dzięki którym Twoje wsparcie staje się coraz bardziej osobiste.",
      color: "warning",
    },
  ];

  return (
    <section id="steps" className="py-4 section-steps position-relative overflow-hidden">
      <div className="container">
        <div className="text-center mb-5">
          <div className="badge bg-primary-soft text-primary mb-3 px-3 py-2 rounded-pill">
            ✨ Prosty start
          </div>
          <h2 className="display-5 fw-bold mb-3 text-gradient">
            Jak to działa - Twoja podróż w 3 krokach
          </h2>
          <p className="text-muted fs-5 mx-auto" style={{ maxWidth: "820px" }}>
            Start jest prosty: zakładasz konto, wybierasz ścieżkę, a apka prowadzi Cię krótkimi krokami.
          </p>
          <p className="fs-5 mx-auto" style={{ color: "#937efcff", maxWidth: "820px" }}>
            Regularność daje efekty - aplikacja nagradza każdy postęp i pomaga utrzymać motywację.
          </p>
        </div>

        <div className="row g-4">
          {steps.map((step, idx) => (
            <div className="col-lg-4 col-md-6" key={idx}>
              <div className="card steps-card h-100 position-relative overflow-hidden">
                <div className="card-body p-4 d-flex flex-column text-center">
                  <div className={`step-icon mb-3 text-${step.color}`}>
                    <i className={`bi ${step.icon}`}></i>
                  </div>
                  <h5 className="fw-bold mb-2">{step.title}</h5>
                  <p className="text-muted mb-0">{step.text}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StepsSection;
