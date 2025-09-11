import React from "react";
import { Brain, Heart, Target } from "lucide-react";

const OPTIONS = [
  { key: "analityk", label: "Analityk", desc: "Fakty, logika, struktura.", Icon: Brain },
  { key: "mentor", label: "Mentor", desc: "Ciepło, wsparcie, normalizacja.", Icon: Heart },
  { key: "pragmatyk", label: "Pragmatyk", desc: "Konkrety, działanie, prostota.", Icon: Target },
];

export default function PerspectiveSelector({ selected, onSelect }) {
  return (
    <div className="aj-perspective">
      <div className="aj-persp-title">Wybierz ton rozmowy (opcjonalnie)</div>
      <div className="aj-persp-grid">
        {OPTIONS.map(({ key, label, desc, Icon }) => {
          const isActive = selected === key;
          return (
            <button
              key={key}
              type="button"
              className={`aj-persp-card ${isActive ? "active" : ""}`}
              onClick={() => onSelect(isActive ? null : key)}
            >
              <span className="aj-persp-icon" aria-hidden>
                <Icon size={16} />
              </span>
              <span className="aj-persp-label">{label}</span>
              <span className="aj-persp-desc">{desc}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

