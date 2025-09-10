import React, { useState, useEffect, useContext } from "react";
import { ProgressBar, Alert, Button, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../api/axiosInstance";

import Step1_Situation from "./Step1_Situation";
import Step2_Intensity from "./Step2_Intensity";
import Step3_Emotions from "./Step3_Emotions";
import Step4_Reaction from "./Step4_Reaction";
import Step5_Insights from "./Step5_Insights";
import Step6_AISupport from "./Step6_AISupport";
import StressJournalSummary from "./StressJournalSummary";

const TOTAL_STEPS = 7;

const StressJournalWizard = ({ onStepChange }) => {
  const navigate = useNavigate();
  const { aiSupportEnabled } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    situation_description: "",
    stress_level: 5,
    physical_reactions: "",
    emotional_reactions: "",
    thought_patterns: "",
    coping_strategy: "",
    strategy_effectiveness: 5,
    insights: "",
    ai_enabled: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Ustawienie domyślnej wartości AI na podstawie profilu użytkownika
  useEffect(() => {
    if (aiSupportEnabled !== null) {
      setFormData((prevData) => ({
        ...prevData,
        ai_enabled: aiSupportEnabled,
      }));
    }
  }, [aiSupportEnabled]);

  // --- LOGIKA NAWIGACJI ---
  const handleNext = () => {
    if (currentStep < TOTAL_STEPS) setCurrentStep(currentStep + 1);
  };
  const handlePrev = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  // Powiadamiaj rodzica o zmianie kroku (np. do sterowania sekcjami info)
  useEffect(() => {
    if (typeof onStepChange === "function") {
      onStepChange(currentStep);
    }
  }, [currentStep, onStepChange]);

  // Funkcja mapująca numeryczną wartość stresu na tekstową oczekiwaną przez API
  const mapStressLevel = (level) => {
    if (level <= 2) return "VERY_LOW";
    if (level <= 4) return "LOW";
    if (level <= 6) return "MEDIUM";
    if (level <= 8) return "HIGH";
    return "VERY_HIGH";
  };

  // --- LOGIKA WYSYŁANIA DANYCH ---
  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    // Przygotowanie danych do wysłania (mapowanie poziomu stresu)
    const payload = {
      ...formData,
      stress_level: mapStressLevel(formData.stress_level),
    };

    try {
      const response = await axiosInstance.post("/tools/stressjournal/", payload);
      const newId = response?.data?.id;
      if (newId) {
        navigate(`/tools/stress-journal/${newId}`, { state: { reward: true } });
      } else {
        navigate("/tools/stress-journal");
      }
    } catch (err) {
      setError("Wystąpił błąd podczas zapisywania wpisu. Spróbuj ponownie.");
      console.error(err);
      setCurrentStep(TOTAL_STEPS); // Wróć do podsumowania w razie błędu
    } finally {
      setLoading(false);
    }
  };

  // --- RENDEROWANIE KOMPONENTU ---
  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <Step1_Situation formData={formData} setFormData={setFormData} />
        );
      case 2:
        return (
          <Step2_Intensity formData={formData} setFormData={setFormData} />
        );
      case 3:
        return <Step3_Emotions formData={formData} setFormData={setFormData} />;
      case 4:
        return <Step4_Reaction formData={formData} setFormData={setFormData} />;
      case 5:
        return <Step5_Insights formData={formData} setFormData={setFormData} />;
      case 6:
        return (
          <Step6_AISupport
            formData={formData}
            setFormData={setFormData}
            defaultAiEnabled={aiSupportEnabled}
          />
        );
      case 7:
        return <StressJournalSummary formData={formData} />; // podsumowanie
      default:
        return null;
    }
  };

  return (
    <div className="sj-wizard">
      <div className="sj-step-header">
        <div className="sj-step-label">
          {currentStep < TOTAL_STEPS
            ? `Krok ${currentStep} z ${TOTAL_STEPS - 1}`
            : "Podsumowanie"}
        </div>
        <ProgressBar
          now={(currentStep / TOTAL_STEPS) * 100}
          className="sj-progress"
          variant="info"
        />
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <AnimatePresence mode="wait">
        <div key={currentStep} className="sj-step-content">
          {renderCurrentStep()}
        </div>
      </AnimatePresence>

      <div className="d-flex justify-content-between mt-5 sj-actions">
        <Button
          variant="outline-secondary"
          size="lg"
          onClick={handlePrev}
          disabled={currentStep === 1 || loading}
        >
          Wstecz
        </Button>

        {currentStep < TOTAL_STEPS ? (
          <Button
            variant="primary"
            size="lg"
            className="sj-next-btn"
            onClick={handleNext}
            disabled={loading}
          >
            {currentStep === TOTAL_STEPS - 1 ? "Zobacz podsumowanie" : "Dalej"}
          </Button>
        ) : (
          <Button
            variant="success"
            size="lg"
            className="sj-submit-btn"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <Spinner as="span" animation="border" size="sm" />
            ) : (
              "Zapisz i zakończ"
            )}
          </Button>
        )}
      </div>
    </div>
  );
};

export default StressJournalWizard;
