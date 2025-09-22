import React from "react";
import { Compass, Brain, HelpingHand, CheckCircle2, Sparkles, Database, BookOpen } from "lucide-react";
import NavigatorWizard from "../components/navigator/NavigatorWizard";
import SectionHeader from "../components/dashboard/SectionHeader";
import "../components/dashboard/styles/Dashboard.css";

export default function NavigatorSpokojuPage() {
  const [currentStep, setCurrentStep] = React.useState(1);
  const steps = ["Sytuacja", "Diagnoza", "Pomoc", "Toolkit"];

  return (
    <div className="navigator-page">
      {/* Hero nagłówek w stylu strefy detoksu */}
      <section className="dashboard-hero-full">
        <div className="hero-full-inner">
          <h1 className="hero-full-title">
            <span className="day-icon"><Compass size={18} /></span>
            Nawigator Spokoju
          </h1>
          <p className="hero-full-tagline">
            Prowadzona, 4‑krokowa wyprawa do odzyskania spokoju.
          </p>
        </div>
      </section>

      {/* Globalny stepper pod nagłówkiem */}
      <div className="navigator-global-stepper">
        <div className="nw-stepper">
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

      {/* Szeroki kontener z kartą jak „Szybki start” */}
      <section className="navigator-section">
        <div className="card shadow-sm card-variant-activity mb-4 navigator-stage-card">
          <div className="card-body">
            {/* Wizard bez wewnętrznych stepperów; scena aktualnego kroku */}
            <NavigatorWizard onStepChange={setCurrentStep} />
          </div>
        </div>
        <div className="navigator-note text-secondary">
          Po wygenerowaniu toolkitu najważniejsze wnioski trafią automatycznie do Twojej Pamięci (otwórz z paska bocznego).
        </div>
      </section>
    </div>
  );
}
