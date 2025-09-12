import React from "react";
import { Sunrise } from "lucide-react";
import HopeWizard from "../components/navigator/HopeWizard";
import "../components/dashboard/styles/Dashboard.css";

export default function KultywatorNadzieiPage() {
  const [currentStep, setCurrentStep] = React.useState(1);
  const steps = ["Sytuacja", "Perspektywa", "Pomoc", "Toolkit"];

  return (
    <div className="navigator-page">
      <section className="dashboard-hero-full">
        <div className="hero-full-inner">
          <h1 className="hero-full-title">
            <span className="day-icon"><Sunrise size={18} /></span>
            Kultywator Nadziei
          </h1>
          <p className="hero-full-tagline">4‑krokowa ścieżka poszerzania perspektywy i praktyk wdzięczności.</p>
        </div>
      </section>

      <div className="navigator-global-stepper" style={{ padding: '10px 16px 0' }}>
        <div className="nw-stepper" style={{ display: 'flex', justifyContent: 'center' }}>
          {steps.map((label, idx) => {
            const i = idx; const active = currentStep - 1 === i; const done = currentStep - 1 > i;
            return (
              <div key={label} className={`nw-step-pill ${active ? 'active' : ''} ${done ? 'done' : ''}`}>
                <div className="nw-step-label"><span className="num">{i+1}</span><span>{label}</span></div>
              </div>
            );
          })}
        </div>
      </div>

      <section className="navigator-section" style={{ marginTop: 16, padding: '0 16px 16px' }}>
        <div className="card shadow-sm card-variant-activity mb-4 navigator-stage-card">
          <div className="card-body">
            <HopeWizard onStepChange={setCurrentStep} />
          </div>
        </div>
        <div className="text-secondary" style={{ padding: '0 4px' }}>
          Najważniejsze wnioski zapisują się w Pamięci (ikona w pasku bocznym).
        </div>
      </section>
    </div>
  );
}

