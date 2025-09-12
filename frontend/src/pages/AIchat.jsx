import React from "react";
import { useOutletContext } from "react-router-dom";
import { postPathChat, getMemoryFragments } from "../api/aiJournalService";
import "../styles/pathChat.css";

function TypingDots() {
  return (
    <div className="pc-typing" aria-hidden>
      <span />
      <span />
      <span />
    </div>
  );
}

const AIchat = () => {
  const { dashboardData } = useOutletContext() || {};
  const pathCode = dashboardData?.user?.path_code_name || null;
  const [messages, setMessages] = React.useState([]);
  const [input, setInput] = React.useState("");
  const [typing, setTyping] = React.useState(false);
  const scrollRef = React.useRef(null);

  React.useEffect(() => {
    const init = async () => {
      try {
        const mem = await getMemoryFragments({ path: pathCode, limit: 1 });
        const hasMem = Array.isArray(mem) ? mem.length > 0 : (mem?.results || []).length > 0;
        const welcome = hasMem
          ? "Witaj z powrotem w Twojej przestrzeni rozmowy. Pamiętam Twoje ostatnie wglądy i mantry. O czym chcesz dziś porozmawiać?"
          : "Witaj w Twojej przestrzeni rozmowy. Z czasem będę uczyć się Ciebie, korzystając z narzędzi takich jak Nawigator Spokoju. Z czym dziś przychodzisz?";
        setMessages([{ id: "welcome", role: "ai", text: welcome, usedMemory: false }]);
      } catch (_) {
        setMessages([{ id: "welcome", role: "ai", text: "Witaj w Twojej przestrzeni rozmowy. Z czym dziś przychodzisz?", usedMemory: false }]);
      }
    };
    init();
  }, [pathCode]);

  React.useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  const send = async () => {
    if (!input.trim()) return;
    const text = input.trim();
    setMessages((m) => [...m, { id: Date.now() + "-me", role: "me", text }]);
    setInput("");
    setTyping(true);
    try {
      const data = await postPathChat({ message: text, pathCode });
      const used = Array.isArray(data?.used_fragment_ids) && data.used_fragment_ids.length > 0;
      setMessages((m) => [
        ...m,
        { id: Date.now() + "-ai", role: "ai", text: data?.reply || "", usedMemory: used },
      ]);
    } catch (e) {
      setMessages((m) => [...m, { id: Date.now() + "-err", role: "ai", text: "Przepraszam, mam trudność z odpowiedzią. Spróbuj proszę ponownie.", usedMemory: false }]);
    } finally {
      setTyping(false);
    }
  };

  return (
    <div className="path-chat-page">
      <div className="pc-wrap">
        <div className="pc-header">
          <h1 className="pc-title">Twoja Przestrzeń Rozmowy</h1>
          <p className="pc-sub">Miejsce na swobodną rozmowę i łączenie kropek z Twojej ścieżki.</p>
        </div>
        <div className="pc-chat" ref={scrollRef}>
          {messages.map((m) => (
            <div key={m.id} className={`pc-msg ${m.role}`}>
              <div className="pc-bubble">
                <span className="pc-text">{m.text}</span>
                {m.role === "ai" && m.usedMemory && (
                  <span className="pc-memory" title="Ta odpowiedź została spersonalizowana na podstawie Twojej Pamięci.">🧠</span>
                )}
              </div>
            </div>
          ))}
          {typing && (
            <div className="pc-msg ai">
              <div className="pc-bubble"><TypingDots /></div>
            </div>
          )}
        </div>
        <div className="pc-input">
          <textarea
            className="pc-textarea"
            rows={2}
            placeholder="Napisz wiadomość…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button className="pc-send" onClick={send} disabled={!input.trim()}>
            Wyślij
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIchat;
