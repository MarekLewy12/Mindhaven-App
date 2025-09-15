import React from "react";
import {
  X,
  MessageSquareHeart,
  Send,
  Brain,
  Heart,
  Target,
} from "lucide-react";
import { postPathChat, getMemoryFragments } from "../../api/aiJournalService";
import "../../styles/pathChat.css";

function TypingDots() {
  return (
    <div className="pc-typing" aria-hidden>
      <span />
      <span />
      <span />
    </div>
  );
}

export default function ChatDrawer({ open, onClose, pathCode }) {
  const [messages, setMessages] = React.useState([]);
  const [input, setInput] = React.useState("");
  const [typing, setTyping] = React.useState(false);
  const [mode, setMode] = React.useState("analyst"); // 'analyst' | 'mentor' | 'pragmatist'
  const scrollRef = React.useRef(null);

  React.useEffect(() => {
    if (!open) return;
    if (messages.length > 0) return;
    const init = async () => {
      try {
        const mem = await getMemoryFragments({ path: pathCode, limit: 1 });
        const hasMem = Array.isArray(mem)
          ? mem.length > 0
          : (mem?.results || []).length > 0;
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
  }, [open, pathCode, messages.length]);

  React.useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing, open]);

  const send = async () => {
    if (!input.trim()) return;
    const text = input.trim();
    setMessages((m) => [...m, { id: Date.now() + "-me", role: "me", text }]);
    setInput("");
    setTyping(true);
    try {
      const data = await postPathChat({ message: text, pathCode, mode });
      const used =
        Array.isArray(data?.used_fragment_ids) &&
        data.used_fragment_ids.length > 0;
      setMessages((m) => [
        ...m,
        {
          id: Date.now() + "-ai",
          role: "ai",
          text: data?.reply || "",
          usedMemory: used,
        },
      ]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        {
          id: Date.now() + "-err",
          role: "ai",
          text: "Przepraszam, mam trudność z odpowiedzią. Spróbuj proszę ponownie.",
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

  return (
    <div
      className={`aj-drawer chat-drawer ${open ? "open" : ""}`}
      role="dialog"
      aria-label="Twoja Przestrzeń Rozmowy"
    >
      <div className="aj-drawer-header">
        <div className="aj-drawer-left">
          <div className="aj-drawer-title">
            <MessageSquareHeart size={16} /> Twoja Przestrzeń Rozmowy
          </div>
          <div className="aj-drawer-hint" aria-live="polite">
            🧠 oznacza odpowiedź opartą na Twojej Pamięci (z innych narzędzi)
          </div>
        </div>
        <button
          className="aj-drawer-close"
          onClick={onClose}
          aria-label="Zamknij"
        >
          <X size={18} />
        </button>
      </div>
      <div className="aj-drawer-content" ref={scrollRef}>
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
      </div>
      <div className="chat-input-footer">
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
        <div className="pc-input">
          <textarea
            className="pc-textarea"
            rows={3}
            placeholder="Napisz wiadomość…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button className="pc-send" onClick={send} disabled={!input.trim()}>
            Wyślij
          </button>
        </div>
      </div>
    </div>
  );
}
