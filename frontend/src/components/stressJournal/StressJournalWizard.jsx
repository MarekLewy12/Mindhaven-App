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

const StressJournalWizard = () => {
  const navigate = useNavigate();
  const { aiSupportDefaultEnabled } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    situation_description: "",
    stress_level: 5,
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
    if (aiSupportDefaultEnabled !== null) {
      setFormData((prevData) => ({
        ...prevData,
        ai_enabled: aiSupportDefaultEnabled,
      }));
    }
  }, [aiSupportDefaultEnabled]);

  // --- LOGIKA NAWIGACJI ---
  const handleNext = () => {
    if (currentStep < TOTAL_STEPS) setCurrentStep(currentStep + 1);
  };
  const handlePrev = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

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
      await axiosInstance.post("/tools/stressjournal/", payload);
      // TODO: np. dodać przekierowanie na stronę z podziękowaniem i przyznanymi punktami XP
      navigate("/dashboard");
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
            defaultAiEnabled={aiSupportDefaultEnabled}
          />
        );
      case 7:
        return <StressJournalSummary formData={formData} />; // podsumowanie
      default:
        return null;
    }
  };

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto" }}>
      <ProgressBar
        now={(currentStep / TOTAL_STEPS) * 100}
        label={
          currentStep < TOTAL_STEPS
            ? `Krok ${currentStep}/${TOTAL_STEPS - 1}`
            : "Podsumowanie"
        }
        className="mb-4"
        style={{ height: "12px", borderRadius: "10px" }}
        variant="info"
      />

      {error && <Alert variant="danger">{error}</Alert>}

      <AnimatePresence mode="wait">
        <div key={currentStep} className="step-content">
          {renderCurrentStep()}
        </div>
      </AnimatePresence>

      <div className="d-flex justify-content-between mt-5">
        <Button
          variant="outline-secondary"
          onClick={handlePrev}
          disabled={currentStep === 1 || loading}
        >
          Wstecz
        </Button>

        {currentStep < TOTAL_STEPS ? (
          <Button variant="primary" onClick={handleNext} disabled={loading}>
            {currentStep === TOTAL_STEPS - 1 ? "Zobacz podsumowanie" : "Dalej"}
          </Button>
        ) : (
          <Button
            variant="success"
            onClick={handleSubmit}
            disabled={loading}
            style={{ minWidth: "150px" }}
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
