import React from "react";
import { HelpingHand } from "lucide-react";

export default function Step3_AssistanceSelector({ options, selected, onSelect }) {
  const list = Array.isArray(options) ? options : [];
  return (
    <div className="nw-step nw-step3">
      <div className="nw-section">
        <div className="nw-section-header">
          <HelpingHand size={18} />
          <span>Wybierz formę pomocy</span>
        </div>
        <p className="nw-subtext">
          Kliknij jedną z proponowanych ścieżek – przygotuję spersonalizowany zestaw narzędzi.
        </p>
        <div className="nw-grid">
          {list.map((opt, i) => {
            const isActive = selected === opt;
            return (
              <button
                key={i}
                type="button"
                className={`nw-card ${isActive ? "active" : ""}`}
                onClick={() => onSelect(isActive ? null : opt)}
                title={typeof opt === 'string' ? opt : ''}
              >
                <div className="nw-card-title">{typeof opt === 'string' ? opt : String(opt)}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

