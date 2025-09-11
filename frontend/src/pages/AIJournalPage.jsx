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

  const scrollRef = useAutoScroll(messages);

  const stage = useMemo(() => {
    if (!session) return 0;
    if (!session.cognitive_distortion_identified) return 1; // po diagnostyce, etap 2
    if (!session.reframing_challenge_data) return 2; // generowanie wyzwania
    if (!session.intervention_toolkit) return 3; // toolkit
    return 4; // koniec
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
        const summary = (ds && (ds.podsumowanie || ds.summary)) || null;
        const signals = (ds && (ds.sygnaly_reakcji || ds.signals)) || null;
        const intro = [];
        if (summary) intro.push(`Podsumowanie: ${summary}`);
        if (signals && Array.isArray(signals) && signals.length)
          intro.push(`Sygnały: ${signals.join(", ")}`);

        setMessages(
          [
            { from: "ai", text: intro.length ? intro.join("\n") : null },
            { from: "ai", text: question },
          ].filter(Boolean),
        );
        setInput("");
      } else if (data?.result) {
        // one-shot
        setMessages([
          { from: "ai", text: JSON.stringify(data.result, null, 2) },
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
    setMessages((prev) => [...prev, { from: "me", text: userText }]);
    setInput("");
    try {
      const updated = await respondAiJournalEntry(session.id, userText);
      setSession(updated);

      if (!updated.cognitive_distortion_identified) {
        // neutralny komunikat jeśli brak odpowiedzi
        setMessages((prev) => [
          ...prev,
          { from: "ai", text: "Dziękuję. Zastanawiam się nad tym…" },
        ]);
      } else if (!updated.reframing_challenge_data) {
        // identyfikacja zwrócona, ale bez wyzwania...
        setMessages((prev) => [
          ...prev,
          {
            from: "ai",
            text: `Zauważone zniekształcenie: ${updated.cognitive_distortion_identified}`,
          },
        ]);
      } else if (!updated.intervention_toolkit) {
        // Wygenerowano wyzwanie
        const ch = updated.reframing_challenge_data;
        const wyzwanie = ch?.wyzwanie || ch?.challenge || null;
        const pytania = ch?.pytania_pomocnicze || ch?.questions || [];
        const wskazowka = ch?.wskazowka || ch?.tip || null;

        const lines = [];
        if (updated.cognitive_distortion_identified) {
          lines.push(
            `Zauważone zniekształcenie: ${updated.cognitive_distortion_identified}`,
          );
        }
        if (wyzwanie) lines.push(`Wyzwanie: ${wyzwanie}`);
        if (Array.isArray(pytania) && pytania.length)
          lines.push(`Pytania pomocnicze: ${pytania.join(" · ")}`);
        if (wskazowka) lines.push(`Wskazówka: ${wskazowka}`);

        setMessages((prev) => [
          ...prev,
          { from: "ai", text: lines.join("\n") },
          {
            from: "ai",
            text: "Daj znać, co przychodzi Ci do głowy po tym wyzwaniu.",
          },
        ]);
      } else {
        // Toolkit gotowy (koniec)
        const tk = updated.intervention_toolkit || {};
        const technika = tk.technika || tk.technique || "Technika";
        const eksperyment =
          tk.mikro_eksperyment || tk.experiment || "Mikro-eksperyment";
        const kompas = tk.pytanie_kompas || tk.compass || "Pytanie kompas";
        setMessages((prev) => [
          ...prev,
          { from: "ai", text: `Technika: ${technika}` },
          { from: "ai", text: `Mikro-eksperyment: ${eksperyment}` },
          { from: "ai", text: `Pytanie kompas: ${kompas}` },
          {
            from: "ai",
            text: "Świetna robota. Jeśli chcesz, możesz zacząć nową sesję.",
          },
        ]);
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

  const steps = [
    { step: 1, label: "Diagnoza", icon: Compass },
    { step: 2, label: "Identyfikacja", icon: Brain },
    { step: 3, label: "Wyzwanie", icon: MessageSquare },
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
          <div className="aj-chat" ref={scrollRef}>
            <AnimatePresence initial={false}>
              {messages.map((m, idx) => (
                <Message from={m.from} key={idx}>
                  {m.text}
                </Message>
              ))}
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

          {session && stage < 4 && (
            <div className="aj-input-wrap">
              <textarea
                className="aj-input"
                placeholder={
                  stage === 1
                    ? "Twoja odpowiedź…"
                    : stage === 2
                      ? "Co pojawiło się po wyzwaniu?"
                      : "Jak chcesz zamknąć tę sesję?"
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

          {session && stage === 4 && (
            <div className="aj-actions">
              <button className="aj-btn primary" onClick={resetAll}>
                Nowa sesja
              </button>
            </div>
          )}
        </motion.div>
      </Container>
    </div>
  );
};

export default AIJournalPage;
