import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useOutletContext } from "react-router-dom";
import {
  createAiJournalEntry,
  respondAiJournalEntry,
} from "../../api/aiJournalService";
import Step1_InputForm from "./Step1_InputForm";
import Step2_DiagnosisCard from "./Step2_DiagnosisCard";
import Step3_AssistanceSelector from "./Step3_AssistanceSelector";
import Step4_ToolkitCard from "./Step4_ToolkitCard";
import "./styles/NavigatorWizard.css";

const TOOL_TYPE = "TRENER_PEWNOSCI";

function extractOptions(challenge) {
  if (!challenge) return [];
  const keys = ["opcje_pomocy", "sugestie", "pomoc", "pytania_pomocnicze"];
  for (const k of keys) {
    const v = challenge[k];
    if (Array.isArray(v)) return v;
    if (typeof v === "string") return [v];
  }
  return [];
}

const DEFAULT_ASSISTANCE = [
  "Zapis do Skarbca Dowodów",
  "Zastosuj atut w nowym kontekście",
  "Własna afirmacja działania",
];

function ensureThreeOptions(arr) {
  const list = Array.isArray(arr) ? arr.filter(Boolean).map(String) : [];
  if (list.length >= 3) return list.slice(0, 3);
  const needed = 3 - list.length;
  const fillers = DEFAULT_ASSISTANCE.filter((x) => !list.includes(x)).slice(
    0,
    needed
  );
  return [...list, ...fillers];
}

export default function ConfidenceWizard({ onStepChange, onSuccess }) {
  const navigate = useNavigate();
  const outlet = useOutletContext();
  const { openPathChat } = outlet || {};
  const [step, setStep] = React.useState(1);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(null);

  const [session, setSession] = React.useState(null);
  const [inputText, setInputText] = React.useState("");
  const [assistanceOptions, setAssistanceOptions] = React.useState([]);
  const [selectedOption, setSelectedOption] = React.useState(null);

  React.useEffect(() => {
    if (typeof onStepChange === "function") onStepChange(step);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  async function handleAnalyze() {
    if (!inputText.trim()) return;
    setError(null);
    setLoading(true);
    try {
      const created = await createAiJournalEntry(TOOL_TYPE, inputText.trim());
      setSession(created);
      try {
        const updated = await respondAiJournalEntry(
          created.id,
          inputText.trim()
        );
        setSession(updated);
        const raw = extractOptions(updated.reframing_challenge_data);
        setAssistanceOptions(ensureThreeOptions(raw));
      } catch (e) {}
      setStep(2);

      // Wywołaj callback do odświeżenia sidebar
      if (typeof onSuccess === "function") {
        onSuccess();
      }
    } catch (e) {
      setError(
        e?.response?.data?.detail || "Nie udało się zainicjować analizy."
      );
    } finally {
      setLoading(false);
    }
  }

  function goToHelp() {
    if (!assistanceOptions || assistanceOptions.length === 0) {
      setError("Brak opcji pomocy – spróbuj ponownie.");
      return;
    }
    setStep(3);
  }

  async function handleGenerateToolkit() {
    if (!session || !selectedOption) return;
    setLoading(true);
    setError(null);
    try {
      const updated = await respondAiJournalEntry(session.id, selectedOption);
      setSession(updated);
      setStep(4);

      // Wywołaj callback do odświeżenia sidebar
      if (typeof onSuccess === "function") {
        onSuccess();
      }
    } catch (e) {
      setError(e?.response?.data?.detail || "Nie udało się złożyć toolkitu.");
    } finally {
      setLoading(false);
    }
  }

  function handleFinish() {
    navigate("/tools");
  }

  function handleOpenChat() {
    if (typeof openPathChat === "function") {
      openPathChat();
      return;
    }
  }

  function resetAll() {
    setStep(1);
    setSession(null);
    setInputText("");
    setAssistanceOptions([]);
    setSelectedOption(null);
    setError(null);
  }

  const stepTitle = () => {
    switch (step) {
      case 1:
        return "Krok 1: Opisz swój sukces lub mocną stronę";
      case 2:
        return "Krok 2: Twoja zidentyfikowana mocna strona";
      case 3:
        return "Krok 3: Wybierz sposób utrwalenia";
      case 4:
        return "Krok 4: Twój zestaw wzmacniający";
      default:
        return "Krok";
    }
  };

  return (
    <div className="nw-wizard" role="region" aria-label="Trener Pewności">
      <div className="nw-content">
        <div className="nw-stage-title">{stepTitle()}</div>
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <Step1_InputForm
                value={inputText}
                onChange={setInputText}
                introText="Opisz sytuację, w której poczułeś(-aś) się kompetentny(-a) lub dumny(-a) z siebie."
                placeholder="Opisz swój sukces lub mocną stronę..."
              />
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <Step2_DiagnosisCard
                diagnosticSummary={session?.diagnostic_summary}
                distortionCode={session?.cognitive_distortion_identified}
                title="Zidentyfikowana mocna strona / dowód kompetencji"
              />
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <Step3_AssistanceSelector
                options={assistanceOptions}
                selected={selectedOption}
                onSelect={setSelectedOption}
                title="Wybierz formę wzmacniania"
                subtitle="Kliknij jedną z propozycji – przygotuję prosty plan utrwalenia."
              />
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <Step4_ToolkitCard
                toolkit={session?.intervention_toolkit}
                mantraLabel="Afirmacja wartości"
                compassLabel="Pytanie wzmacniające"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <div className="nw-error" role="alert">
            {error}
          </div>
        )}
      </div>

      <div className="nw-actionbar">
        {step > 1 && (
          <button className="nw-btn text" onClick={resetAll} disabled={loading}>
            Zacznij od nowa
          </button>
        )}
        {step === 1 && (
          <button
            className="nw-btn primary"
            onClick={handleAnalyze}
            disabled={loading || !inputText.trim()}
          >
            {loading ? "Analizuję…" : "Przeanalizuj mój sukces"}
          </button>
        )}
        {step === 2 && (
          <button
            className="nw-btn primary"
            onClick={goToHelp}
            disabled={loading}
          >
            Pokaż, jak to utrwalić
          </button>
        )}
        {step === 3 && (
          <button
            className="nw-btn primary"
            onClick={handleGenerateToolkit}
            disabled={loading || !selectedOption}
          >
            {loading ? "Generuję…" : "Wygeneruj mój plan wzmocnienia"}
          </button>
        )}
        {step === 4 && (
          <div className="nw-final-actions">
            <button
              className="nw-btn primary"
              onClick={handleFinish}
              disabled={loading}
            >
              Zapisz w Pamięci i Zakończ
            </button>
            <button
              className="nw-btn ghost"
              onClick={handleOpenChat}
              disabled={loading}
            >
              Chcę o tym porozmawiać w AI Chat
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
