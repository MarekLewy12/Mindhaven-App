import React from "react";
import { useNavigate } from "react-router-dom";
import { MessageSquareHeart, Clock, Lock, Brain } from "lucide-react";
import SectionHeader from "./SectionHeader";

export default function ChatHeroCard({ onOpen }) {
  const navigate = useNavigate();
  const go = () => {
    if (typeof onOpen === 'function') return onOpen();
    navigate("/ai-chat");
  };

  return (
    <div className="chat-hero-card card shadow-sm" role="button" onClick={go}>
      <div className="chat-hero-bg" aria-hidden />
      <div className="card-body chat-hero-layout">
        <div className="chat-hero-icon">
          <div className="icon-wrap">
            <MessageSquareHeart size={28} />
          </div>
        </div>
        <div className="chat-hero-content">
          <div className="chat-hero-title">Twoja Przestrzeń Rozmowy</div>
          <div className="chat-hero-sub">
            Porozmawiaj ze swoim osobistym asystentem, aby połączyć kropki,
            pogłębić wglądy z narzędzi i znaleźć nowe perspektywy.
          </div>
          <div className="chat-hero-hint">
            💡 Asystent korzysta z Twojej Pamięci, aby jak najlepiej Cię wspierać. Skrót: Ctrl+Shift+K
          </div>
        </div>
        <div className="chat-hero-action">
          <button type="button" className="btn btn-primary chat-hero-btn" onClick={(e) => { e.stopPropagation(); go(); }}>
            Rozpocznij rozmowę →
          </button>
          <div className="chat-hero-meta" aria-label="Metadane rozmowy">
            <span className="chat-hero-chip"><Clock size={14} /> ~ 1 min</span>
            <span className="chat-hero-chip"><Lock size={14} /> prywatne</span>
            <span className="chat-hero-chip"><Brain size={14} /> korzysta z Pamięci</span>
          </div>
        </div>
      </div>
    </div>
  );
}
