import React from "react";

export default function Step1_InputForm({ value, onChange, introText, placeholder }) {
  const intro = introText || (
    "W kilku zdaniach opisz, co Cię teraz martwi lub stresuje. To pomoże mi zrozumieć kontekst i przygotować diagnozę."
  );
  const ph = placeholder || "Napisz swój opis tutaj...";
  return (
    <div className="nw-step nw-step1">
      <div className="nw-intro">
        <p className="nw-subtext">{intro}</p>
      </div>
      <div className="nw-input-wrap">
        <textarea
          className="nw-textarea"
          placeholder={ph}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={6}
        />
      </div>
    </div>
  );
}
