import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useOutletContext } from "react-router-dom";
import { Brain, HelpingHand, CheckCircle2 } from "lucide-react";
import {
  createAiJournalEntry,
  respondAiJournalEntry,
} from "../../api/aiJournalService";
import Step1_InputForm from "./Step1_InputForm";
import Step2_DiagnosisCard from "./Step2_DiagnosisCard";
import Step3_AssistanceSelector from "./Step3_AssistanceSelector";
import Step4_ToolkitCard from "./Step4_ToolkitCard";
import "./styles/NavigatorWizard.css";

const TOOL_TYPE = "NAVIGATOR_SPOKOJU";

function StepPill({ active, done, label, icon: Icon, index }) {
  return (
    <motion.div
      className={`nw-step-pill ${active ? "active" : ""} ${done ? "done" : ""}`}
      layout
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
    >
      <div className="nw-step-icon">
        <Icon size={16} />
      </div>
      <div className="nw-step-label">
        <span className="num">{index + 1}</span>
        <span>{label}</span>
      </div>
    </motion.div>
  );
}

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
  "Technika przeformułowania myśli",
  "Ćwiczenie uziemienia w ciele",
  "Perspektywa życzliwego obserwatora",
];

function ensureThreeOptions(arr) {
  const list = Array.isArray(arr) ? arr.filter(Boolean).map(String) : [];
  if (list.length >= 3) return list.slice(0, 3);
  const needed = 3 - list.length;
  const fillers = DEFAULT_ASSISTANCE.filter((x) => !list.includes(x)).slice(0, needed);
  return [...list, ...fillers];
}

export default function NavigatorWizard({ onStepChange }) {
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

  const steps = [
    { label: "Sytuacja" },
    { label: "Diagnoza" },
    { label: "Pomoc" },
    { label: "Toolkit" },
  ];

  React.useEffect(() => {
    if (typeof onStepChange === 'function') onStepChange(step);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  async function handleAnalyze() {
    if (!inputText.trim()) return;
    setError(null);
    setLoading(true);
    try {
      const created = await createAiJournalEntry(TOOL_TYPE, inputText.trim());
      setSession(created);
      // Automatycznie przejdź do identyfikacji i wygeneruj propozycje pomocy
      try {
        const updated = await respondAiJournalEntry(created.id, inputText.trim());
        setSession(updated);
        const raw = extractOptions(updated.reframing_challenge_data);
        setAssistanceOptions(ensureThreeOptions(raw));
      } catch (e) {
        // Jeśli nie uda się od razu – krok 2 pokaże to co jest
      }
      setStep(2);
    } catch (e) {
      setError(e?.response?.data?.detail || "Nie udało się zainicjować analizy.");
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
    } catch (e) {
      setError(e?.response?.data?.detail || "Nie udało się złożyć toolkitu.");
    } finally {
      setLoading(false);
    }
  }

  function handleFinish() {
    // Toolkit jest już zapisany, destylacja uruchomiona w backendzie.
    navigate("/tools");
  }

  function handleOpenChat() {
    if (typeof openPathChat === 'function') {
      openPathChat();
      return;
    }
    // fallback: brak nawigacji do starej trasy
  }

  function resetAll() {
    setStep(1);
    setSession(null);
    setInputText("");
    setAssistanceOptions([]);
    setSelectedOption(null);
    setError(null);
  }

  const activeIndex = step - 1;

  function stepTitle() {
    switch (step) {
      case 1: return "Krok 1: Opisz swoją sytuację";
      case 2: return "Krok 2: Twoja diagnoza";
      case 3: return "Krok 3: Wybierz formę pomocy";
      case 4: return "Krok 4: Twój osobisty zestaw narzędzi";
      default: return "Krok";
    }
  }

  return (
    <div className="nw-wizard" role="region" aria-label="Nawigator Spokoju">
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
                <Step1_InputForm value={inputText} onChange={setInputText} />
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
                <Step4_ToolkitCard toolkit={session?.intervention_toolkit} />
              </motion.div>
            )}
          </AnimatePresence>

          {error && <div className="nw-error" role="alert">{error}</div>}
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
              {loading ? "Analizuję…" : "Przeanalizuj moją sytuację"}
            </button>
          )}

          {step === 2 && (
            <button className="nw-btn primary" onClick={goToHelp} disabled={loading}>
              Rozumiem, pokaż jak mogę sobie pomóc
            </button>
          )}

          {step === 3 && (
            <button
              className="nw-btn primary"
              onClick={handleGenerateToolkit}
              disabled={loading || !selectedOption}
            >
              {loading ? "Generuję…" : "Wygeneruj dla mnie osobisty zestaw narzędzi"}
            </button>
          )}

          {step === 4 && (
            <div className="nw-final-actions">
              <button className="nw-btn primary" onClick={handleFinish} disabled={loading}>
                Zapisz w Pamięci i Zakończ
              </button>
              <button className="nw-btn ghost" onClick={handleOpenChat} disabled={loading}>
                Chcę o tym porozmawiać w AI Chat
              </button>
            </div>
          )}
        </div>
    </div>
  );
}
