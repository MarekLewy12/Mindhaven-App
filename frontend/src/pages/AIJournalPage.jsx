import React, { useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Container, Spinner } from "react-bootstrap";
import {
  Sparkles,
  MessageSquare,
  Compass,
  Brain,
  CheckCircle2,
} from "lucide-react";
import {
  createAiJournalEntry,
  respondAiJournalEntry,
} from "../api/aiJournalService";
import "../styles/aiJournal.css";
import DiagnosticMessage from "../components/aiJournal/DiagnosticMessage";
import AssistanceMessage from "../components/aiJournal/AssistanceMessage";
import ToolkitMessage from "../components/aiJournal/ToolkitMessage";
import PerspectiveSelector from "../components/aiJournal/PerspectiveSelector";
import MemoryDrawer from "../components/aiJournal/MemoryDrawer";
import SessionSummaryModal from "../components/aiJournal/SessionSummaryModal";
import { getAiJournalMemory, clearAllAiJournalMemory } from "../api/aiJournalService";

const TOOL_TYPE = "NAVIGATOR_SPOKOJU";

function useAutoScroll(dep) {
  const ref = useRef(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [dep]);
  return ref;
}

const StepPill = ({ step, active, done, label, icon: Icon }) => (
  <motion.div
    className={`aj-step-pill ${active ? "active" : ""} ${done ? "done" : ""}`}
    layout
    transition={{ type: "spring", stiffness: 400, damping: 30 }}
  >
    <div className="aj-step-icon">
      <Icon size={16} />
    </div>
    <div className="aj-step-label">
      <span className="num">{step}</span>
      <span>{label}</span>
    </div>
  </motion.div>
);

const TypingDots = () => (
  <div className="typing">
    <span />
    <span />
    <span />
  </div>
);

const Message = ({ from, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -6 }}
    transition={{ duration: 0.22 }}
    className={`msg ${from}`}
  >
    <div className="bubble">{children}</div>
  </motion.div>
);

const AIJournalPage = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [session, setSession] = useState(null);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [selectedPerspective, setSelectedPerspective] = useState(null);
  const [memoryOpen, setMemoryOpen] = useState(false);
  const [memoryData, setMemoryData] = useState(null);
  const [summaryModalOpen, setSummaryModalOpen] = useState(false);
  const [summarySession, setSummarySession] = useState(null);

  const scrollRef = useAutoScroll(messages);

  const stage = useMemo(() => {
    if (!session) return 0;
    const s = session.current_stage;
    if (s === 'identification') return 1;
    if (s === 'assistance') return 2;
    if (s === 'toolkit') return 3;
    if (s === 'open_chat') return 4;
    // fallback heurystyczny
    if (!session.cognitive_distortion_identified) return 1;
    if (!session.reframing_challenge_data) return 2;
    if (!session.intervention_toolkit) return 3;
    return 4;
  }, [session]);

  const startConversation = async () => {
    if (!input.trim()) return;
    setError(null);
    setLoading(true);
    try {
      const data = await createAiJournalEntry(TOOL_TYPE, input.trim());
      // Odpowiedź z backendu dla konwersacji (diagnostic_summary)
      if (data?.diagnostic_summary) {
        setSession(data);
        const ds = data.diagnostic_summary;
        const question =
          (ds && (ds.pytanie_diagnostyczne || ds.pytanie || ds.question)) ||
          "Z czym chcesz dziś popracować?";

        setMessages([
          { from: "ai", type: "diagnostic", payload: ds },
          { from: "ai", type: "text", payload: question },
        ]);
        setInput("");
      } else if (data?.result) {
        // one-shot
        setMessages([
          { from: "ai", type: "text", payload: JSON.stringify(data.result, null, 2) },
        ]);
      } else {
        setError("Nie udało się zainicjować sesji.");
      }
    } catch (e) {
      setError(e?.response?.data?.detail || "Błąd uruchamiania sesji.");
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async () => {
    if (!session || !input.trim()) return;
    setError(null);
    setLoading(true);
    const userText = input.trim();
    const enhanced = selectedPerspective
      ? `[PERSPEKTYWA:${selectedPerspective}] ${userText}`
      : userText;
    setMessages((prev) => [...prev, { from: "me", type: "text", payload: userText }]);
    setInput("");
    try {
      const updated = await respondAiJournalEntry(session.id, enhanced);
      setSession(updated);

      if (!updated.cognitive_distortion_identified) {
        // neutralny komunikat jeśli brak odpowiedzi
        setMessages((prev) => [...prev, { from: "ai", type: "text", payload: "Dziękuję. Zastanawiam się nad tym…" }]);
      } else if (!updated.reframing_challenge_data) {
        // identyfikacja zwrócona, ale bez wyzwania...
        setMessages((prev) => [...prev, { from: "ai", type: "text", payload: `Zauważone zniekształcenie: ${updated.cognitive_distortion_identified}` }]);
      } else if (!updated.intervention_toolkit) {
        // Wygenerowano wyzwanie
        setMessages((prev) => [
          ...prev,
          { from: "ai", type: "assistance", payload: updated.reframing_challenge_data },
          { from: "ai", type: "text", payload: "Daj znać, czy któraś z propozycji pomocy jest dla Ciebie najbardziej użyteczna." },
        ]);
      } else {
        // Po toolkicie – może to być pierwsze zakończenie (toolkit) lub dalsza rozmowa (open_chat_reply)
        if (updated.open_chat_reply !== undefined) {
          const oc = updated.open_chat_reply;
          const replyText = typeof oc === 'string' ? oc : (oc?.reply || JSON.stringify(oc));
          setMessages((prev) => [
            ...prev,
            { from: "ai", type: "text", payload: replyText },
          ]);
        } else {
          setMessages((prev) => [
            ...prev,
            { from: "ai", type: "toolkit", payload: updated.intervention_toolkit },
            { from: "ai", type: "text", payload: "Świetna robota. Jeśli chcesz, możesz kontynuować rozmowę." },
          ]);
        }
      }
    } catch (e) {
      setError(e?.response?.data?.detail || "Błąd podczas odpowiedzi.");
    } finally {
      setLoading(false);
    }
  };

  const resetAll = () => {
    setSession(null);
    setMessages([]);
    setInput("");
    setError(null);
  };

  const toggleMemory = async () => {
    const open = !memoryOpen;
    setMemoryOpen(open);
    if (open) {
      try {
        const data = await getAiJournalMemory(session?.id || null);
        setMemoryData(data);
      } catch (e) {
        // pomiń błędy ciszej
      }
    }
  };

  const clearAllMemory = async () => {
    try {
      // opcjonalne potwierdzenie
      if (!window.confirm('Na pewno usunąć całą pamięć? Tego nie można cofnąć.')) return;
      await clearAllAiJournalMemory();
      const data = await getAiJournalMemory(session?.id || null);
      setMemoryData(data);
    } catch (e) {
      // pomiń błędy czyszczenia – w przyszłości dodamy toast
    }
  };

  const steps = [
    { step: 1, label: "Diagnoza", icon: Compass },
    { step: 2, label: "Identyfikacja", icon: Brain },
    { step: 3, label: "Pomoc", icon: MessageSquare },
    { step: 4, label: "Toolkit", icon: CheckCircle2 },
  ];

  return (
    <div className="aj-page">
      <div className="aj-hero">
        <div className="aj-hero-inner text-center">
          <Sparkles size={56} className="aj-hero-icon" />
          <h1 className="aj-hero-title">Navigator Spokoju (AI)</h1>
          <p className="aj-hero-sub">
            Konwersacyjny przewodnik po ukojenie i klarowność. Zada pytania,
            pomoże nazwać wzorce i zaproponuje mini‑pakiet interwencji.
          </p>
          <div style={{ marginTop: 8 }}>
            <button className="aj-btn memory" onClick={toggleMemory} aria-label="Otwórz pamięć">
              <Brain size={16} /> Pamięć
            </button>
          </div>
        </div>
      </div>

      <Container className="aj-container">
        <motion.div className="aj-steps" layout>
          {steps.map((s, i) => (
            <StepPill
              key={s.step}
              step={s.step}
              label={s.label}
              icon={s.icon}
              active={stage === i + 1}
              done={stage > i + 1}
            />
          ))}
        </motion.div>

        <motion.div className="aj-card" layout>
          {session?.intervention_toolkit && (
            <PerspectiveSelector selected={selectedPerspective} onSelect={setSelectedPerspective} />
          )}
          <div className="aj-chat" ref={scrollRef}>
            <AnimatePresence initial={false}>
              {messages.map((m, idx) => {
                const renderContent = () => {
                  if (m.type === "diagnostic") return <DiagnosticMessage data={m.payload} />;
                  if (m.type === "assistance") return <AssistanceMessage data={m.payload} />;
                  if (m.type === "toolkit") return <ToolkitMessage data={m.payload} />;
                  const text = typeof m?.payload === 'string' ? m.payload : (m.text || "");
                  return text;
                };
                return (
                  <Message from={m.from} key={idx}>
                    {renderContent()}
                  </Message>
                );
              })}
              {loading && (
                <motion.div
                  key="typing"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="msg ai"
                >
                  <div className="bubble">
                    <TypingDots />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {error && <div className="aj-error">{error}</div>}

          {!session && (
            <div className="aj-input-wrap">
              <textarea
                className="aj-input"
                placeholder="Opisz krótko, co Cię teraz martwi lub niepokoi…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                rows={4}
              />
              <button
                className="aj-btn start"
                onClick={startConversation}
                disabled={loading || !input.trim()}
              >
                {loading ? <Spinner size="sm" /> : "Rozpocznij"}
              </button>
            </div>
          )}

          {session && (
            <div className="aj-input-wrap">
              <textarea
                className="aj-input"
                placeholder={
                  stage === 1 ? "Twoja odpowiedź…"
                  : stage === 2 ? "Która z propozycji pomocy jest dla Ciebie najbardziej użyteczna?"
                  : stage === 3 ? "Gotowe – możesz dopytać lub poprosić o doprecyzowanie…"
                  : "Kontynuuj rozmowę…"
                }
                value={input}
                onChange={(e) => setInput(e.target.value)}
                rows={3}
              />
              <button
                className="aj-btn primary"
                onClick={handleRespond}
                disabled={loading || !input.trim()}
              >
                {loading ? <Spinner size="sm" /> : "Wyślij"}
              </button>
              <button
                className="aj-btn ghost"
                onClick={resetAll}
                disabled={loading}
              >
                Zacznij od nowa
              </button>
            </div>
          )}
        </motion.div>
      </Container>
      <MemoryDrawer
        open={memoryOpen}
        onClose={() => setMemoryOpen(false)}
        data={memoryData}
        onSelectSession={(s) => { setSummarySession(s); setSummaryModalOpen(true); }}
        onClearAll={clearAllMemory}
      />
      <SessionSummaryModal
        show={summaryModalOpen}
        onHide={() => setSummaryModalOpen(false)}
        session={summarySession}
      />
    </div>
  );
};

export default AIJournalPage;
