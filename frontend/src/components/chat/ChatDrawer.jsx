import React from "react";
import {
  X,
  MessageSquareHeart,
  Send,
  Brain,
  Heart,
  Target,
  Sparkles,
  Crown,
} from "lucide-react";
import {
  postPathChat,
  getMemoryFragments,
  endPathChatSession,
} from "../../api/aiJournalService";
import { useNotification } from "../../context/NotificationContext";
import ConfirmationModal from "../shared/ConfirmationModal";
import "../../styles/pathChat.css";

// Uproszczona konfiguracja - tylko podstawowe stany
const SESSION_STATUS_CONFIG = {
  ACTIVE: {
    label: "Sesja aktywna",
    tone: "active",
    description:
      "Rozmowa jest otwarta. Możesz zakończyć ją, gdy uznasz to za potrzebne.",
  },
};

const normalizeSessionPayload = (payload, fallbackId = null) => {
  if (!payload) return null;

  const rawSession = payload.session ? payload.session : payload;
  const sessionId =
    payload.session_id ?? rawSession.id ?? payload.id ?? fallbackId ?? null;

  return {
    ...rawSession,
    id: sessionId,
    path_code: rawSession.path_code ?? payload.path_code ?? null,
    distillation_queued:
      typeof rawSession.distillation_queued !== "undefined"
        ? rawSession.distillation_queued
        : (payload.distillation_queued ?? false),
  };
};

function TypingDots() {
  return (
    <div className="pc-typing" aria-hidden>
      <span />
      <span />
      <span />
    </div>
  );
}

export default function ChatDrawer({
  open,
  onClose,
  pathCode,
  session,
  onSessionChange,
  onSessionClear,
}) {
  const { addNotification } = useNotification();
  const [messages, setMessages] = React.useState([]);
  const [input, setInput] = React.useState("");
  const [typing, setTyping] = React.useState(false);
  const [mode, setMode] = React.useState("analyst"); // 'analyst' | 'mentor' | 'pragmatist'
  const [sessionState, setSessionState] = React.useState(session || null);
  const [showEndModal, setShowEndModal] = React.useState(false);
  const [endingSession, setEndingSession] = React.useState(false);
  const [cooldownRemaining, setCooldownRemaining] = React.useState(null);
  const [premiumMode, setPremiumMode] = React.useState(false);
  const [premiumIntent, setPremiumIntent] = React.useState(null);
  const scrollRef = React.useRef(null);

  const normalizedPathCode = React.useMemo(() => {
    return pathCode ? String(pathCode).toUpperCase() : null;
  }, [pathCode]);

  React.useEffect(() => {
    setSessionState(session || null);
  }, [session]);

  React.useEffect(() => {
    if (!open) {
      setShowEndModal(false);
      setPremiumMode(false);
      setPremiumIntent(null);
    }
  }, [open]);

  React.useEffect(() => {
    if (!premiumMode) {
      setPremiumIntent(null);
    }
  }, [premiumMode]);

  React.useEffect(() => {
    if (cooldownRemaining === null) {
      return;
    }
    if (cooldownRemaining <= 0) {
      setCooldownRemaining(null);
      return;
    }
    const timer = setInterval(() => {
      setCooldownRemaining((prev) => {
        if (prev === null) return prev;
        return prev > 1 ? prev - 1 : null;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownRemaining]);

  const propagateSession = React.useCallback(
    (nextSession) => {
      setSessionState(nextSession);
      if (nextSession) {
        onSessionChange?.(nextSession);
      } else {
        onSessionClear?.();
      }
    },
    [onSessionChange, onSessionClear]
  );

  React.useEffect(() => {
    if (!open) return;
    if (messages.length > 0) return;
    if (!normalizedPathCode) {
      setMessages([
        {
          id: "welcome",
          role: "ai",
          text: "Witaj w Twojej przestrzeni rozmowy. Z czym dziś przychodzisz?",
          usedMemory: false,
        },
      ]);
      return;
    }

    const init = async () => {
      try {
        const mem = await getMemoryFragments({
          pathCode: normalizedPathCode,
          limit: 1,
        });
        const results = Array.isArray(mem) ? mem : mem?.results || [];
        const hasMem = Array.isArray(results) && results.length > 0;
        const welcome = hasMem
          ? "Witaj z powrotem w Twojej przestrzeni rozmowy. Pamiętam Twoje ostatnie wglądy i mantry. O czym chcesz dziś porozmawiać?"
          : "Witaj w Twojej przestrzeni rozmowy. Z czasem będę uczyć się Ciebie, korzystając z narzędzi takich jak Nawigator Spokoju. Z czym dziś przychodzisz?";
        setMessages([
          { id: "welcome", role: "ai", text: welcome, usedMemory: false },
        ]);
      } catch (_) {
        setMessages([
          {
            id: "welcome",
            role: "ai",
            text: "Witaj w Twojej przestrzeni rozmowy. Z czym dziś przychodzisz?",
            usedMemory: false,
          },
        ]);
      }
    };

    init();
  }, [open, normalizedPathCode, messages.length]);

  React.useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing, open]);

  const send = async () => {
    if (!input.trim()) return;
    if (premiumMode && !premiumIntent) return;
    if (!normalizedPathCode) {
      return;
    }

    const text = input.trim();
    setMessages((m) => [...m, { id: `${Date.now()}-me`, role: "me", text }]);
    setInput("");
    setTyping(true);
    setCooldownRemaining(null);

    try {
      const data = await postPathChat({
        message: text,
        pathCode: normalizedPathCode,
        mode,
      });

      const used =
        Array.isArray(data?.used_fragment_ids) &&
        data.used_fragment_ids.length > 0;
      const replyText = data?.reply || "";

      setMessages((m) => [
        ...m,
        {
          id: `${Date.now()}-ai`,
          role: "ai",
          text: replyText,
          usedMemory: used,
        },
      ]);

      const nextSession = normalizeSessionPayload(data, sessionState?.id);
      propagateSession(nextSession);
    } catch (error) {
      const detail = error?.response?.data?.detail;
      if (detail) {
        addNotification(detail, "error");
      } else {
        addNotification(
          "Przepraszam, mam trudność z odpowiedzią. Spróbuj ponownie za chwilę.",
          "error"
        );
      }

      setMessages((m) => [
        ...m,
        {
          id: `${Date.now()}-err`,
          role: "ai",
          text:
            detail ||
            "Przepraszam, mam trudność z odpowiedzią. Spróbuj proszę ponownie.",
          usedMemory: false,
        },
      ]);
    } finally {
      setTyping(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.isComposing || e.nativeEvent.isComposing) return;
    // Enter = wyślij, Shift+Enter = nowa linia
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (input.trim()) send();
    }
  };

  const handleEndSession = async (shouldDistill) => {
    if (!sessionState?.id) {
      setShowEndModal(false);
      return;
    }
    setEndingSession(true);
    setCooldownRemaining(null);
    try {
      await endPathChatSession({
        sessionId: sessionState.id,
        shouldDistill,
      });

      // Po udanym zakończeniu - wyczyść czat i zresetuj stan
      setMessages([]);
      setSessionState(null);
      onSessionClear?.();

      if (shouldDistill) {
        addNotification(
          "Rozmowa została wysłana do podsumowania i zapisana w Twojej Pamięci MindHaven!",
          "success",
          5000
        );
      } else {
        addNotification("Sesja została zakończona.", "success");
      }
    } catch (error) {
      const { response } = error || {};
      const data = response?.data;
      const status = response?.status;

      if (status === 429) {
        if (data?.cooldown_seconds) {
          setCooldownRemaining(data.cooldown_seconds);
        }
        addNotification(
          data?.detail ||
            "Destylacja niedostępna w tej chwili. Spróbuj ponownie za kilka chwil.",
          "warning"
        );
      } else if (status === 503) {
        addNotification(
          data?.detail ||
            "Kolejka destylacji jest chwilowo zajęta. Spróbuj ponownie za moment.",
          "error"
        );
      } else {
        addNotification(
          "Nie udało się zakończyć sesji. Spróbuj ponownie za chwilę.",
          "error"
        );
      }
    } finally {
      setEndingSession(false);
      setShowEndModal(false);
    }
  };

  const sessionStatusMeta = React.useMemo(() => {
    if (!sessionState) {
      return {
        label: "Nowa sesja",
        tone: "neutral",
        description:
          "Wyślij pierwszą wiadomość, aby rozpocząć nową sesję rozmowy.",
      };
    }

    // Dla aktywnej sesji używamy konfiguracji, dla pozostałych domyślną
    return (
      SESSION_STATUS_CONFIG.ACTIVE || {
        label: "Sesja aktywna",
        tone: "active",
        description:
          "Rozmowa jest otwarta. Możesz zakończyć ją, gdy uznasz to za potrzebne.",
      }
    );
  }, [sessionState]);

  const sessionToneClass = sessionStatusMeta?.tone || "neutral";

  const extraStatusNotes = React.useMemo(() => {
    const notes = [];
    if (cooldownRemaining !== null) {
      notes.push(`Spróbuj ponownie za ${cooldownRemaining}s.`);
    }
    return notes;
  }, [cooldownRemaining]);

  const canEndSession = sessionState?.id; // Sesja może być zakończona jeśli ma ID

  const togglePremiumMode = () => {
    setPremiumMode((prev) => !prev);
  };

  const premiumIntents = React.useMemo(
    () => [
      {
        key: "strategic",
        emoji: "🎯",
        title: "Strategia",
        description: "Planowanie wartości i długofalowych celów",
      },
      {
        key: "breakthrough",
        emoji: "💥",
        title: "Przełom",
        description: "Odblokuj stagnację i znajdź nowe perspektywy",
      },
      {
        key: "celebration",
        emoji: "🎉",
        title: "Celebracja",
        description: "Doceń swój postęp i wzmocnij swoje zasoby",
      },
      {
        key: "crisis",
        emoji: "💬",
        title: "Kryzys",
        description: "Znajdź spokój i wsparcie w trudnym momencie",
      },
    ],
    []
  );

  const handlePremiumIntentSelect = (intentKey) => {
    setPremiumIntent((prev) => {
      if (prev === intentKey) {
        return prev;
      }
      return intentKey;
    });

    const selected = premiumIntents.find((intent) => intent.key === intentKey);
    if (selected) {
      setMessages((prev) => [
        ...prev,
        {
          id: `premium-${intentKey}-${Date.now()}`,
          role: "ai",
          text: `Świetnie, skupmy się dziś na sesji ${selected.title.toLowerCase()}. Zacznijmy od krótkiej refleksji: co jest dla Ciebie najważniejsze w tym obszarze teraz?`,
          usedMemory: false,
        },
      ]);
    }
  };

  const shouldShowMessages = !premiumMode || Boolean(premiumIntent);

  return (
    <div
      className={`aj-drawer chat-drawer ${open ? "open" : ""} ${premiumMode ? "premium-mode" : ""}`.trim()}
      role="dialog"
      aria-label="Twoja Przestrzeń Rozmowy"
    >
      <div className={`aj-drawer-header ${premiumMode ? "premium" : ""}`}>
        <div className="aj-drawer-left">
          <div className="aj-drawer-title">
            {premiumMode ? (
              <>
                <Crown size={16} /> Tryb Premium aktywny
              </>
            ) : (
              <>
                <MessageSquareHeart size={16} /> Twoja Przestrzeń Rozmowy
              </>
            )}
          </div>
          <div className="aj-drawer-hint" aria-live="polite">
            {premiumMode
              ? "Rozszerzona przestrzeń rozmowy z pełnym kontekstem"
              : "🧠 oznacza odpowiedź bazującą na Twoich zapisanych wglądach"}
          </div>
        </div>
        <div className="chat-drawer-actions">
          <button
            type="button"
            className={`chat-premium-toggle ${premiumMode ? "active" : ""}`}
            onClick={togglePremiumMode}
            aria-pressed={premiumMode}
            disabled
            aria-disabled="true"
          >
            <Crown size={16} aria-hidden />
            TRYB PREMIUM
          </button>
          <span className="chat-premium-note" aria-live="polite">
            tryb premium dostępny wkrótce...
          </span>
          <button
            className="aj-drawer-close"
            onClick={onClose}
            aria-label="Zamknij"
          >
            <X size={18} />
          </button>
        </div>
      </div>
      <div
        className={`aj-drawer-content ${
          premiumMode ? "premium-mode" : ""
        } ${premiumMode && !premiumIntent ? "premium-intent-center" : ""}`.trim()}
        ref={scrollRef}
      >
        {premiumMode && (
          <div className="premium-intent-section">
            <h3>Wybierz, jak chcesz dziś poprowadzić sesję z Mentorem:</h3>
            <div className="premium-intent-grid">
              {premiumIntents.map((intent) => (
                <button
                  key={intent.key}
                  type="button"
                  className={`premium-intent-btn ${
                    premiumIntent === intent.key ? "selected" : ""
                  }`}
                  onClick={() => handlePremiumIntentSelect(intent.key)}
                >
                  <span className="intent-emoji" aria-hidden>
                    {intent.emoji}
                  </span>
                  <div className="intent-details">
                    <span className="intent-title">{intent.title}</span>
                    <span className="intent-description">
                      {intent.description}
                    </span>
                  </div>
                </button>
              ))}
            </div>
            {premiumIntent && (
              <div className="premium-intent-selected" role="status">
                Sesja w trybie: {premiumIntents.find((i) => i.key === premiumIntent)?.title}
              </div>
            )}
          </div>
        )}

        {shouldShowMessages && (
          <div className="pc-chat" style={{ padding: 0 }}>
            {messages.map((m) => (
              <div key={m.id} className={`pc-msg ${m.role}`}>
                <div className="pc-bubble">
                  <span className="pc-text">{m.text}</span>
                  {m.role === "ai" && m.usedMemory && (
                    <span
                      className="pc-memory"
                      title="Ta odpowiedź została spersonalizowana na podstawie Twojej Pamięci."
                    >
                      🧠
                    </span>
                  )}
                </div>
              </div>
            ))}
            {typing && (
              <div className="pc-msg ai">
                <div className="pc-bubble">
                  <TypingDots />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      <div className="chat-input-footer">
        {!premiumMode && (
          <div className="pc-session-meta" role="status">
            <div className="pc-session-head">
              <span className={`pc-session-pill ${sessionToneClass}`}>
                <span>{sessionStatusMeta?.label}</span>
              </span>
              {sessionStatusMeta?.description && (
                <span className="pc-session-description-inline">
                  {sessionStatusMeta.description}
                </span>
              )}
              {canEndSession && (
                <button
                  type="button"
                  className="pc-end-session"
                  onClick={() => setShowEndModal(true)}
                  disabled={endingSession}
                >
                  <Sparkles size={14} aria-hidden />
                  <span>Zakończ i podsumuj</span>
                </button>
              )}
            </div>
            {extraStatusNotes.map((note, idx) => (
              <p className="pc-session-note" key={`session-note-${idx}`}>
                {note}
              </p>
            ))}
          </div>
        )}

        {!premiumMode && (
          <div className="pc-modes" role="tablist" aria-label="Tryb rozmowy">
            <button
              type="button"
              className={`pc-mode ${mode === "analyst" ? "active" : ""}`}
              onClick={() => setMode("analyst")}
              role="tab"
              aria-selected={mode === "analyst"}
            >
              <span className="pc-mode-icon" aria-hidden>
                <Brain size={12} />
              </span>
              <span> Analityk</span>
            </button>
            <button
              type="button"
              className={`pc-mode ${mode === "mentor" ? "active" : ""}`}
              onClick={() => setMode("mentor")}
              role="tab"
              aria-selected={mode === "mentor"}
            >
              <span className="pc-mode-icon" aria-hidden>
                <Heart size={12} />
              </span>
              <span> Mentor</span>
            </button>
            <button
              type="button"
              className={`pc-mode ${mode === "pragmatist" ? "active" : ""}`}
              onClick={() => setMode("pragmatist")}
              role="tab"
              aria-selected={mode === "pragmatist"}
            >
              <span className="pc-mode-icon" aria-hidden>
                <Target size={12} />
              </span>
              <span> Pragmatyk</span>
            </button>
          </div>
        )}
        <div className="pc-input">
          <textarea
            className="pc-textarea"
            rows={3}
            placeholder={
              premiumMode && !premiumIntent
                ? "Wybierz najpierw intencję sesji Premium"
                : "Napisz wiadomość…"
            }
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button
            className="pc-send"
            onClick={send}
            disabled={
              !input.trim() ||
              typing ||
              (premiumMode && !premiumIntent)
            }
          >
            Wyślij
          </button>
        </div>
      </div>
      <ConfirmationModal
        open={showEndModal}
        title="Zakończyć obecną sesję?"
        message="Czy chcesz zapisać kluczowe wnioski z tej rozmowy w swojej Pamięci MindHaven?"
        primaryLabel="Tak, zapisz wnioski"
        primaryIcon={<Sparkles size={16} aria-hidden />}
        onPrimary={() => handleEndSession(true)}
        secondaryLabel="Nie, tylko zakończ"
        onSecondary={() => handleEndSession(false)}
        cancelLabel="Anuluj"
        onCancel={() => {
          if (!endingSession) {
            setShowEndModal(false);
          }
        }}
        loading={endingSession}
      />
    </div>
  );
}
