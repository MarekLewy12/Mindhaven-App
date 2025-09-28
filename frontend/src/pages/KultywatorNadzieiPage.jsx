import React from "react";
import { useOutletContext } from "react-router-dom";
import { Sunrise } from "lucide-react";
import HopeWizard from "../components/navigator/HopeWizard";
import "../components/dashboard/styles/Dashboard.css";

export default function KultywatorNadzieiPage() {
  const { refetchDashboardDataSilent } = useOutletContext() || {};
  const [currentStep, setCurrentStep] = React.useState(1);
  const steps = ["Sytuacja", "Perspektywa", "Pomoc", "Toolkit"];

  const handleSuccess = () => {
    if (typeof refetchDashboardDataSilent === "function") {
      refetchDashboardDataSilent();
    }
  };

  return (
    <div className="navigator-page">
      <section className="dashboard-hero-full">
        <div className="hero-full-inner">
          <h1 className="hero-full-title">
            <span className="day-icon">
              <Sunrise size={18} />
            </span>
            Kultywator Nadziei
          </h1>
          <p className="hero-full-tagline">
            4‑krokowa ścieżka poszerzania perspektywy i praktyk wdzięczności.
          </p>
        </div>
      </section>

      <div className="navigator-global-stepper">
        <div className="nw-stepper">
          {steps.map((label, idx) => {
            const i = idx;
            const active = currentStep - 1 === i;
            const done = currentStep - 1 > i;
            return (
              <div
                key={label}
                className={`nw-step-pill ${active ? "active" : ""} ${done ? "done" : ""}`}
              >
                <div className="nw-step-label">
                  <span className="num">{i + 1}</span>
                  <span>{label}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <section className="navigator-section">
        <div className="card shadow-sm card-variant-activity mb-4 navigator-stage-card">
          <div className="card-body">
            <HopeWizard
              onStepChange={setCurrentStep}
              onSuccess={handleSuccess}
            />
          </div>
        </div>
        <div className="navigator-note text-secondary">
          Najważniejsze wnioski zapisują się w Pamięci (ikona w pasku bocznym).
        </div>
      </section>
    </div>
  );
}
